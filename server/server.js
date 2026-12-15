// Import dependencies
import express from "express";
import "dotenv/config";
import pool from "./db.js";
import { auth } from "express-oauth2-jwt-bearer";

// Initialize Express app
const app = express();
app.use(express.json());

// Verify Auth0 access tokens on protected routes
const checkJwt = auth({
  audience: process.env.AUTH0_AUDIENCE,
  issuerBaseURL: `https://${process.env.AUTH0_DOMAIN}/`,
  tokenSigningAlg: "RS256",
});

// Get or create the authenticated user's profile
app.get("/api/me", checkJwt, async (req, res) => {
  try {
    const payload = req.auth.payload;

    // Get verified identity claims from Auth0
    const auth0Id = payload.sub;
    const email = payload["https://game-library-api/email"];
    const displayName = payload["https://game-library-api/display_name"];

    if (!auth0Id || !email) {
      return res.status(400).json({
        error: "Missing user information from Auth0",
      });
    }

    // Create the user if they don't exist, otherwise update their profile
    const result = await pool.query(
      `INSERT INTO users (auth0_id, email, display_name)
       VALUES ($1, $2, $3)
       ON CONFLICT (auth0_id)
       DO UPDATE SET
        email = EXCLUDED.email,
        display_name = COALESCE(EXCLUDED.display_name, users.display_name)
       RETURNING id, auth0_id, email, display_name, created_at`,
       [auth0Id, email, displayName ?? null]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error retrieving user profile:", error.message);

    res.status(500).json({
      error: "Unable to retrieve user profile",
    });
  }
});

// Retrieve the database user associated with the authenticated Auth0 account
async function getUserId(req, res, next) {
  try {
    const auth0Id = req.auth.payload.sub;

    const result = await pool.query(
      "SELECT id FROM users WHERE auth0_id = $1",
      [auth0Id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "User profile not found",
      });
    }

    req.userId = result.rows[0].id;

    next();
  } catch (error) {
    console.error("Error retrieving user ID:", error.message);

    res.status(500).json({
      error: "Unable to retrieve user",
    });
  }
}

// Get the authenticated user's settings
app.get("/api/settings", checkJwt, getUserId, async (req, res) => {
  try {
    // Create default settings if they don't exist
    const insertResult = await pool.query(
      `INSERT INTO user_settings (user_id)
       VALUES ($1)
       ON CONFLICT (user_id) DO NOTHING
       RETURNING user_id`,
       [req.userId]
    );

    // Retrieve the user's settings
    const result = await pool.query(
      `SELECT dark_mode, grid_size
       FROM user_settings
       WHERE user_id = $1`,
       [req.userId]
    );

    res.json({
      ...result.rows[0],
      is_new: insertResult.rowCount > 0,
    });
  } catch (error) {
    console.error("Error retrieving user settings:", error.message);

    res.status(500).json({
      error: "Unable to retrieve user settings",
    });
  }
});

// Update the authenticated user's settings
app.put("/api/settings", checkJwt, getUserId, async (req, res) => {
  try {
    const { darkMode, gridSize } = req.body;

    // Validate the submitted settings
    if (
      typeof darkMode !== "boolean" ||
      !["small", "medium", "large"].includes(gridSize)
    ) {
      return res.status(400).json({
        error: "Invalid settings provided",
      });
    }

    // Update the user's settings in the database
    const result = await pool.query(
      `INSERT INTO user_settings (user_id, dark_mode, grid_size)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id)
       DO UPDATE SET
         dark_mode = EXCLUDED.dark_mode,
         grid_size = EXCLUDED.grid_size,
         updated_at = NOW()
       RETURNING dark_mode, grid_size`,
      [req.userId, darkMode, gridSize]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error updating user settings:", error.message);

    res.status(500).json({
      error: "Unable to update user settings",
    });
  }
});

// Get the authenticated user's favorites from Neon
app.get("/api/favorites", checkJwt, getUserId, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT igdb_game_id
       FROM user_favorites
       WHERE user_id = $1
       ORDER BY added_at ASC`,
       [req.userId]
    );

    res.json({
      favorites: result.rows.map((row) => row.igdb_game_id),
    });
  } catch (error) {
    console.error("Error retrieving user favorites:", error.message);

    res.status(500).json({
      error: "Unable to retrieve user favorites",
    });
  }
});


// Update the authenticated user's favorites in Neon
app.put("/api/favorites", checkJwt, getUserId, async (req, res) => {
  let client;

  try {
    const { favorites } = req.body;

    // Validate the favorites array
    if (
      !Array.isArray(favorites) ||
      !favorites.every((id) => Number.isInteger(id) && id > 0)
    ) {
      return res.status(400).json({
        error: "Invalid favorites provided",
      });
    }

    // Remove duplicate game IDs
    const uniqueFavorites = [...new Set(favorites)];

    // Get a database connection for the transaction
    client = await pool.connect();

    // Start the transaction
    await client.query("BEGIN");

    // Remove the user's existing favorites
    await client.query(
      "DELETE FROM user_favorites WHERE user_id = $1",
      [req.userId]
    );

    // Insert the updated favorites
    if (uniqueFavorites.length > 0) {
      const values = [];

      const placeholders = uniqueFavorites.map((gameId, index) => {
        values.push(req.userId, gameId);

        return `($${index * 2 + 1}, $${index * 2 + 2})`;
      });

      await client.query(
        `INSERT INTO user_favorites (user_id, igdb_game_id)
         VALUES ${placeholders.join(", ")}`,
        values
      );
    }

    // Commit the transaction
    await client.query("COMMIT");

    res.json({
      favorites: uniqueFavorites,
    });
  } catch (error) {
    // Roll back the transaction if something fails
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Transaction rollback failed:", rollbackError.message);
      }
    }

    console.error("Error updating user favorites:", error.message);

    res.status(500).json({
      error: "Unable to update user favorites",
    });
  } finally {
    // Release the database connection
    if (client) {
      client.release();
    }
  }
});

// Store Twitch access token in memory
let accessToken = null;
let tokenExpiration = null;

// Get a Twitch access token, using the cached token when available
async function getIgdbAccessToken() {

  // Reuse the cached token if it hasn't expired
  if (accessToken && tokenExpiration > Date.now() + 60_000) {
    return accessToken;
  }

  // Retrieve Twitch credentials from environment variables
  const clientId = process.env.IGDB_CLIENT_ID;
  const clientSecret = process.env.IGDB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("IGDB credentials are missing");
  }

  // Prepare the OAuth request
  const params = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "client_credentials",
  });

  // Request a new access token from Twitch
  const response = await fetch(
    "https://id.twitch.tv/oauth2/token",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params,
    }
  );

  if (!response.ok) {
    const errorDetails = await response.text();

    throw new Error(
      `Twitch authentication failed (${response.status}): ${errorDetails}`
    );
  }

  // Parse and validate the token response
  const data = await response.json();

  if (
    !data.access_token ||
    !Number.isFinite(data.expires_in) ||
    data.expires_in <= 0
  ) {
    throw new Error("Invalid Twitch token response");
  }

  // Cache the token and calculate its expiration time
  accessToken = data.access_token;
  tokenExpiration = Date.now() + data.expires_in * 1000;

  return accessToken;
}

// Fetch lightweight game data from IGDB for the frontend
app.get("/api/games", async (req, res) => {
  try {
    // Get Twitch credentials and access token
    const clientId = process.env.IGDB_CLIENT_ID;
    const accessToken = await getIgdbAccessToken();

    // Define the lightweight IGDB query
    const query = `
      fields
        name,
        genres.name,
        cover.image_id,
        platforms.name;
      where total_rating != null
        & total_rating_count > 50
        & cover != null;
      sort total_rating_count desc;
      limit 50;
    `;

    // Request game data from IGDB
    const response = await fetch(
      "https://api.igdb.com/v4/games",
      {
        method: "POST",
        headers: {
          "Client-ID": clientId,
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
        },
        body: query,
      }
    );

    // Handle unsuccessful IGDB responses
    if (!response.ok) {
      const errorDetails = await response.text();
      console.error("IGDB error:", errorDetails);

      return res.status(response.status).json({
        error: "Failed to fetch games from IGDB",
      });
    }

    // Parse the IGDB response
    const data = await response.json();

    // Make sure IGDB returned an array
    if (!Array.isArray(data)) {
      throw new Error("Invalid IGDB response: expected an array");
    }

    // Filter invalid entries and format game data
    const mappedGames = data
      .filter(
        (game) =>
          game &&
          typeof game === "object" &&
          Number.isInteger(game.id) &&
          typeof game.name === "string"
      )
      .map((game) => ({
        id: game.id,
        title: game.name,
        genre: game.genres?.[0]?.name ?? "Unknown",
        image: game.cover?.image_id
          ? `https://images.igdb.com/igdb/image/upload/t_cover_big/${game.cover.image_id}.jpg`
          : null,
        platforms: (game.platforms ?? []).map((platform) => ({
          platform: {
            id: platform.id,
            name: platform.name,
          },
        })),
      }));

    // Send the formatted games to the frontend
    res.json(mappedGames);

  } catch (error) {
    // Log unexpected errors on the server
    console.error("Error fetching games:", error.message);

    // Send a generic error response to the frontend
    res.status(500).json({
      error: "Something went wrong while fetching games",
    });
  }
});

// Fetch detailed information for a specific game from IGDB
app.get("/api/games/:id", async (req, res) => {
  try {
    // Validate the game ID
    const gameId = Number(req.params.id);

    if (!Number.isInteger(gameId) || gameId <= 0) {
      return res.status(400).json({
        error: "Invalid game ID",
      });
    }

    // Get Twitch credentials and access token
    const clientId = process.env.IGDB_CLIENT_ID;
    const accessToken = await getIgdbAccessToken();

    // Define the detailed IGDB query
    const query = `
      fields
        name,
        summary,
        storyline,
        genres.name,
        cover.image_id,
        screenshots.image_id,
        videos.video_id,
        total_rating,
        total_rating_count,
        first_release_date,
        platforms.name,
        platforms.platform_logo.image_id,
        involved_companies.company.name,
        involved_companies.developer,
        involved_companies.publisher,
        game_modes.name,
        player_perspectives.name,
        themes.name;
      where id = ${gameId};
    `;

    // Request game data from IGDB
    const response = await fetch(
      "https://api.igdb.com/v4/games",
      {
        method: "POST",
        headers: {
          "Client-ID": clientId,
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
        },
        body: query,
      }
    );

    // Handle unsuccessful IGDB responses
    if (!response.ok) {
      const errorDetails = await response.text();
      console.error("IGDB error:", errorDetails);

      return res.status(response.status).json({
        error: "Failed to fetch game details from IGDB",
      });
    }

    // Parse the IGDB response
    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("Invalid IGDB response: expected an array");
    }

    // Check whether the requested game exists
    if (data.length === 0) {
      return res.status(404).json({
        error: "Game not found",
      });
    }

    const game = data[0];

    // Format detailed game data
    const detailedGame = {
      id: game.id,
      title: game.name,
      description: game.summary ?? "No description available.",
      storyline: game.storyline ?? null,

      genres: (game.genres ?? []).map((genre) => genre.name),
      genre: game.genres?.[0]?.name ?? "Unknown",

      image: game.cover?.image_id
        ? `https://images.igdb.com/igdb/image/upload/t_cover_big/${game.cover.image_id}.jpg`
        : null,

      screenshots: (game.screenshots ?? [])
        .filter((screenshot) => screenshot.image_id)
        .map((screenshot) =>
          `https://images.igdb.com/igdb/image/upload/t_1080p/${screenshot.image_id}.jpg`
        ),

      heroImage: game.screenshots?.[0]?.image_id
        ? `https://images.igdb.com/igdb/image/upload/t_1080p/${game.screenshots[0].image_id}.jpg`
        : null,

      videos: (game.videos ?? [])
        .map((video) => video.video_id)
        .filter(Boolean),

      rating: game.total_rating ?? null,
      ratingCount: game.total_rating_count ?? 0,

      released: game.first_release_date
        ? new Date(game.first_release_date * 1000).toISOString()
        : null,

      platforms: (game.platforms ?? []).map((platform) => ({
        platform: {
          id: platform.id,
          name: platform.name,
        },
      })),

      developers: (game.involved_companies ?? [])
        .filter((company) => company.developer)
        .map((company) => company.company?.name)
        .filter(Boolean),

      publishers: (game.involved_companies ?? [])
        .filter((company) => company.publisher)
        .map((company) => company.company?.name)
        .filter(Boolean),

      gameModes: (game.game_modes ?? []).map((mode) => mode.name),
      perspectives: (game.player_perspectives ?? []).map(
        (perspective) => perspective.name
      ),
      themes: (game.themes ?? []).map((theme) => theme.name),
    };

    // Send detailed game data to the frontend
    res.json(detailedGame);

  } catch (error) {
    console.error("Error fetching game details:", error.message);

    res.status(500).json({
      error: "Something went wrong while fetching game details",
    });
  }
});

// Start the Express server
app.listen(3001, () => {
  console.log("Server is running on http://localhost:3001");
});