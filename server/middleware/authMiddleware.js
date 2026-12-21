import { auth } from "express-oauth2-jwt-bearer";
import pool from "../db.js";

// ==================================================
// AUTH0 JWT VERIFICATION
// ==================================================

// Verify Auth0 access tokens on protected API routes.
export const checkJwt = auth({
    audience: process.env.AUTH0_AUDIENCE,
    issuerBaseURL: `https://${process.env.AUTH0_DOMAIN}/`,
    tokenSigningAlg: "RS256",
});

// ==================================================
// DATABASE USER LOOKUP
// ==================================================

// Find the database user associated with the authenticated Auth0 account.
export async function getUserId(req, res, next) {
    try {
        // Retrieve the Auth0 user ID from the verified JWT.
        const auth0Id = req.auth.payload.sub;

        // Look up the corresponding user in the database.
        const result = await pool.query(
            "SELECT id FROM users WHERE auth0_id = $1",
            [auth0Id]
        );

        // Return an error if the user does not exist.
        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "User profile not found",
            });
        }

        // Attach the database user ID for subsequent route handlers.
        req.userId = result.rows[0].id;

        // Continue to the next middleware or route handler.
        next();
    } catch (error) {
        console.error("Error retrieving user ID:", error.message);

        return res.status(500).json({
            error: "Unable to retrieve user",
        });
    }
}