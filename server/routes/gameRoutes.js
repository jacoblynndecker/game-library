import express from "express";

// Import functions that handle IGDB game retrieval.
import {
    getGames,
    getGameDetails,
} from "../services/igdbService.js";

// Create a router for game-related endpoints.
const router = express.Router();

// ==================================================
// GAME ROUTES
// ==================================================

// Get the game library from IGDB.
router.get("/", async (req, res) => {
    try {
        // Retrieve the formatted game library.
        const games = await getGames();

        res.json(games);
    } catch (error) {
        console.error("Error fetching games:", error.message);

        res.status(500).json({
            error: "Something went wrong while fetching games",
        });
    }
});

// Get detailed information for a specific game.
router.get("/:id", async (req, res) => {
    try {
        // Convert the supplied game ID into a number.
        const gameId = Number(req.params.id);

        // Validate the game ID before requesting game details.
        if (!Number.isInteger(gameId) || gameId <= 0) {
            return res.status(400).json({
                error: "Invalid game ID",
            });
        }

        // Retrieve the selected game's detailed information.
        const game = await getGameDetails(gameId);

        // Return a 404 response if the game does not exist.
        if (!game) {
            return res.status(404).json({
                error: "Game not found",
            });
        }

        res.json(game);
    } catch (error) {
        console.error("Error fetching game details:", error.message);

        res.status(500).json({
            error: "Something went wrong while fetching game details",
        });
    }
});

// Export the router for registration in server.js.
export default router;