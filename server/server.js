import express from "express";
import "dotenv/config";

// Import the extracted API route files.
import userRoutes from "./routes/userRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import favoritesRoutes from "./routes/favoritesRoutes.js";
import gameRoutes from "./routes/gameRoutes.js";

// Initialize the Express application.
const app = express();
const PORT = process.env.PORT || 3001;

// Parse incoming JSON request bodies.
app.use(express.json());

// Register API routes.
app.use("/api", userRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/favorites", favoritesRoutes);
app.use("/api/games", gameRoutes);

// Start the backend server.
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});