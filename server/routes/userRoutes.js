import express from "express";
import pool from "../db.js";
import { checkJwt } from "../middleware/authMiddleware.js";

// Create a router for user-related endpoints.
const router = express.Router();

// ==================================================
// USER PROFILE ROUTES
// ==================================================

// Get or create the authenticated user's profile.
router.get("/me", checkJwt, async (req, res) => {
    try {
        // Retrieve the authenticated user's information from Auth0.
        const payload = req.auth.payload;

        const auth0Id = payload.sub;
        const email = payload["https://game-library-api/email"];
        const displayName = payload["https://game-library-api/display_name"];

        // Ensure the required Auth0 information is available.
        if (!auth0Id || !email) {
            return res.status(400).json({
                error: "Missing user information from Auth0",
            });
        }

        // Create the user if they do not exist, or update their existing profile.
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

        // Return the authenticated user's database profile.
        res.json(result.rows[0]);
    } catch (error) {
        console.error("Error retrieving user profile:", error.message);

        res.status(500).json({
            error: "Unable to retrieve user profile",
        });
    }
});

// Export the router for registration in server.js.
export default router;