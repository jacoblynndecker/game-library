import express from "express";
import pool from "../db.js";
import { checkJwt, getUserId } from "../middleware/authMiddleware.js";

// Create a router for favorites-related endpoints.
const router = express.Router();

// ==================================================
// FAVORITES ROUTES
// ==================================================

// Get the authenticated user's favorites.
router.get("/", checkJwt, getUserId, async (req, res) => {
    try {
        // Retrieve the user's saved game IDs.
        const result = await pool.query(
            `SELECT igdb_game_id
             FROM user_favorites
             WHERE user_id = $1
             ORDER BY added_at ASC`,
            [req.userId]
        );

        // Return the favorites as an array of game IDs.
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

// Replace the authenticated user's favorites.
router.put("/", checkJwt, getUserId, async (req, res) => {
    let client;

    try {
        // Extract the submitted favorites array.
        const { favorites } = req.body;

        // Validate that every favorite is a positive integer.
        if (
            !Array.isArray(favorites) ||
            !favorites.every((id) => Number.isInteger(id) && id > 0)
        ) {
            return res.status(400).json({
                error: "Invalid favorites provided",
            });
        }

        // Remove duplicate game IDs before saving.
        const uniqueFavorites = [...new Set(favorites)];

        // Acquire a dedicated database connection for the transaction.
        client = await pool.connect();

        // Begin the transaction.
        await client.query("BEGIN");

        // Remove the user's existing favorites.
        await client.query(
            "DELETE FROM user_favorites WHERE user_id = $1",
            [req.userId]
        );

        // Insert the new favorites if the array is not empty.
        if (uniqueFavorites.length > 0) {
            const values = [];

            // Generate parameterized placeholders for each favorite.
            const placeholders = uniqueFavorites.map((gameId, index) => {
                values.push(req.userId, gameId);

                return `($${index * 2 + 1}, $${index * 2 + 2})`;
            });

            // Insert all new favorites in one database query.
            await client.query(
                `INSERT INTO user_favorites (user_id, igdb_game_id)
                 VALUES ${placeholders.join(", ")}`,
                values
            );
        }

        // Commit the transaction once all operations succeed.
        await client.query("COMMIT");

        // Return the updated favorites.
        res.json({
            favorites: uniqueFavorites,
        });
    } catch (error) {
        // Roll back the transaction if an operation fails.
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
        // Always release the database connection.
        if (client) {
            client.release();
        }
    }
});

// Export the router for registration in server.js.
export default router;