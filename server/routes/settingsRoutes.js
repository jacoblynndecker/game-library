import express from "express";
import pool from "../db.js";
import { checkJwt, getUserId } from "../middleware/authMiddleware.js";

// Create a router for settings-related endpoints.
const router = express.Router();

// ==================================================
// SETTINGS ROUTES
// ==================================================

// Get the authenticated user's settings.
router.get("/", checkJwt, getUserId, async (req, res) => {
    try {
        // Create default settings if no record exists.
        const insertResult = await pool.query(
            `INSERT INTO user_settings (user_id)
             VALUES ($1)
             ON CONFLICT (user_id) DO NOTHING
             RETURNING user_id`,
            [req.userId]
        );

        // Retrieve the user's settings.
        const result = await pool.query(
            `SELECT dark_mode, grid_size
             FROM user_settings
             WHERE user_id = $1`,
            [req.userId]
        );

        // Return the settings and indicate whether they were newly created.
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

// Update the authenticated user's settings.
router.put("/", checkJwt, getUserId, async (req, res) => {
    try {
        // Extract the submitted settings.
        const { darkMode, gridSize } = req.body;

        // Validate the submitted settings.
        if (
            typeof darkMode !== "boolean" ||
            !["small", "medium", "large"].includes(gridSize)
        ) {
            return res.status(400).json({
                error: "Invalid settings provided",
            });
        }

        // Insert or update the user's settings.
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

        // Return the updated settings.
        res.json(result.rows[0]);
    } catch (error) {
        console.error("Error updating user settings:", error.message);

        res.status(500).json({
            error: "Unable to update user settings",
        });
    }
});

// Export the router for registration in server.js.
export default router;