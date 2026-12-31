import { getIgdbAccessToken } from "./twitchAuthService.js";

// Send a query to IGDB and return the matching games.
async function fetchIgdbGames(query) {
    const clientId = process.env.IGDB_CLIENT_ID;

    if (!clientId) {
        throw new Error("IGDB client ID is missing");
    }

    const accessToken = await getIgdbAccessToken();

    const response = await fetch("https://api.igdb.com/v4/games", {
        method: "POST",
        headers: {
            "Client-ID": clientId,
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/json",
        },
        body: query,
    });

    if (!response.ok) {
        const errorDetails = await response.text();
        throw new Error(
            `IGDB request failed (${response.status}): ${errorDetails}`
        );
    }

    const games = await response.json();

    if (!Array.isArray(games)) {
        throw new Error("Invalid response received from IGDB");
    }

    return games;
}

// Retrieve the game list used by the Explore page.
export async function getGames() {
    const query = `
        fields id, name, genres.name, cover.image_id, platforms.id, platforms.name;
        where version_parent = null
            & platforms != null
            & genres != null
            & cover != null;
        sort rating_count desc;
        limit 500;
    `;

    const games = await fetchIgdbGames(query);

    return games
        .filter(
            (game) =>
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
}

// Retrieve and format the full details for one game.
export async function getGameDetails(gameId) {
    const query = `
        fields
            name,
            summary,
            storyline,
            genres.name,
            cover.image_id,
            screenshots.image_id,
            videos.video_id,
            rating,
            rating_count,
            first_release_date,
            platforms.id,
            platforms.name,
            involved_companies.company.name,
            involved_companies.developer,
            involved_companies.publisher,
            game_modes.name,
            player_perspectives.name,
            themes.name;
        where id = ${gameId};
    `;

    const games = await fetchIgdbGames(query);

    if (games.length === 0) {
        return null;
    }

    const game = games[0];

    // Keep only valid screenshots and build their image URLs.
    const screenshots = (game.screenshots ?? [])
        .filter((screenshot) => screenshot.image_id)
        .map(
            (screenshot) =>
                `https://images.igdb.com/igdb/image/upload/t_1080p/${screenshot.image_id}.jpg`
        );

    // Extract developers and publishers from company involvement.
    const developers = (game.involved_companies ?? [])
        .filter((company) => company.developer)
        .map((company) => company.company.name);

    const publishers = (game.involved_companies ?? [])
        .filter((company) => company.publisher)
        .map((company) => company.company.name);

    return {
        id: game.id,
        title: game.name,
        description: game.summary ?? "No description available.",
        storyline: game.storyline ?? null,
        genres: (game.genres ?? []).map((genre) => genre.name),
        genre: game.genres?.[0]?.name ?? "Unknown",
        image: game.cover?.image_id
            ? `https://images.igdb.com/igdb/image/upload/t_cover_big/${game.cover.image_id}.jpg`
            : null,
        screenshots,
        heroImage: screenshots[0] ?? null,
        videos: (game.videos ?? [])
            .map((video) => video.video_id)
            .filter(Boolean),
        rating: game.rating ?? null,
        ratingCount: game.rating_count ?? 0,
        released: game.first_release_date
            ? new Date(game.first_release_date * 1000).toISOString()
            : null,
        platforms: (game.platforms ?? []).map((platform) => ({
            platform: {
                id: platform.id,
                name: platform.name,
            },
        })),
        developers,
        publishers,
        gameModes: (game.game_modes ?? []).map((mode) => mode.name),
        perspectives: (game.player_perspectives ?? []).map(
            (perspective) => perspective.name
        ),
        themes: (game.themes ?? []).map((theme) => theme.name),
    };
}