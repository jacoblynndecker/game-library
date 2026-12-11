import { useState, useEffect, useRef } from "react";

import { useAuth0 } from "@auth0/auth0-react";

import Sidebar from "./components/Sidebar";
import GameDetails from "./components/GameDetails";

// React Router components
import { Routes, Route } from "react-router-dom";

// Page components
import Home from "./pages/Home";
import Explore from "./pages/Explore";
import Favorites from "./pages/Favorites";

function App() {
  // Auth0 authentication information
  const {
    isLoading: authLoading,
    isAuthenticated,
    getAccessTokenSilently,
  } = useAuth0();

  // Authenticated user's database profile
  const [profile, setProfile] = useState(null);

  // Track which user's settings have already been loaded
  const settingsLoadedForUser = useRef(null);

  // Track which user's favorites have already been loaded
  const favoritesLoadedForUser = useRef(null);

  // Track the favorites currently synchronized with Neon
  const favoritesSyncedWithNeon = useRef(null);

  // Track whether the user was previously authenticated
  const wasAuthenticated = useRef(isAuthenticated);

  // Fetch the authenticated user's profile from the backend
  useEffect(() => {
    async function fetchProfile() {
      try {
        const token = await getAccessTokenSilently();

        const response = await fetch("/api/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch user profile");
        }

        const data = await response.json();

        setProfile(data);
      } catch (error) {
        console.error("Error fetching user profile:", error);
        setProfile(null);
      }
    }

    if (!authLoading && isAuthenticated) {
      fetchProfile();
    } else if (!authLoading && !isAuthenticated) {
      setProfile(null);
    }
  }, [authLoading, isAuthenticated, getAccessTokenSilently]);

  // Fetch the authenticated user's settings from Neon
  useEffect(() => {
    async function fetchSettings() {
      try {
        const token = await getAccessTokenSilently();

        const response = await fetch("/api/settings", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch user settings");
        }

        const data = await response.json();

        // If this is a new settings record, migrate local preferences
        if (data.is_new) {
          const updateResponse = await fetch("/api/settings", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              darkMode,
              gridSize,
            }),
          });

          if (!updateResponse.ok) {
            throw new Error("Failed to migrate user settings");
          }
        } else {
          // Otherwise, use the settings already saved in Neon
          setDarkMode(data.dark_mode);
          setGridSize(data.grid_size);
        }

        settingsLoadedForUser.current = profile.id;
      } catch (error) {
        console.error("Error fetching user settings:", error);
      }
    }

    if (!authLoading && isAuthenticated && profile?.id) {
      if (settingsLoadedForUser.current !== profile.id) {
        fetchSettings();
      }
    } else if (!authLoading && !isAuthenticated) {
      settingsLoadedForUser.current = null;
    }
  }, [authLoading, isAuthenticated, profile, getAccessTokenSilently]);

  // Shared Game data
  const [games, setGames] = useState([]);

  // Selected game and API loading/error state
  const [selectedGame, setSelectedGame] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Favorites state, initialized from localStorage
  const [favorites, setFavorites] = useState(() => {
    const savedFavorites = localStorage.getItem("favorites");

    return savedFavorites ? JSON.parse(savedFavorites) : [];
  });

  // Dark mode state, initialized from localStorage
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("darkMode") === "true";
  });

  // Grid size preference, initialized from localStorage
  const [gridSize, setGridSize] = useState(() => {
    const savedGridSize = localStorage.getItem("gridSize");

    return ["small", "medium", "large"].includes(savedGridSize)
      ? savedGridSize
      : "medium";
  });

  // Fetch game data when the app first loads
  useEffect(() => {
    async function fetchGames() {
      try {
        const response = await fetch("/api/games");

        if (!response.ok) {
          throw new Error("Failed to fetch games");
        }

        const data = await response.json();

        setGames(data);
      } catch (error) {
        console.error("Error fetching games: ", error);
        setError("Unable to load games. Please try again later.");
      } finally {
        setLoading(false);
      }
    }

    fetchGames();
  }, []);

  // Save dark mode preference for guests only
  useEffect(() => {
    if (!authLoading && !isAuthenticated && !wasAuthenticated.current) {
      localStorage.setItem("darkMode", darkMode);
    }
  }, [darkMode, authLoading, isAuthenticated]);

  // Save grid size preference for guests only
  useEffect(() => {
    if (!authLoading && !isAuthenticated && !wasAuthenticated.current) {
      localStorage.setItem("gridSize", gridSize);
    }
  }, [gridSize, authLoading, isAuthenticated]);

  // Save settings to Neon whenever they change
  useEffect(() => {
    async function saveSettings() {
      try {
        const token = await getAccessTokenSilently();

        const response = await fetch("/api/settings", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            darkMode,
            gridSize,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to save user settings");
        }

        console.log("Settings saved to Neon");
      } catch (error) {
        console.error("Error saving user settings:", error);
      }
    }

    // Only save after this user's settings have finished loading
    if (
      isAuthenticated &&
      profile?.id &&
      settingsLoadedForUser.current === profile.id
    ) {
      saveSettings();
    }
  }, [darkMode, gridSize, isAuthenticated, profile, getAccessTokenSilently]);

  // Fetch the authenticated user's favorites from Neon
  useEffect(() => {
    async function fetchFavorites() {
      try {
        const token = await getAccessTokenSilently();

        const response = await fetch("/api/favorites", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch user favorites");
        }

        const data = await response.json();

        // Track the favorites loaded from Neon
        favoritesSyncedWithNeon.current = JSON.stringify(data.favorites);

        // Update React state with the favorites from Neon
        setFavorites(data.favorites);

        favoritesLoadedForUser.current = profile.id;
      } catch (error) {
        console.error("Error fetching user favorites:", error);
      }
    }

    if (!authLoading && isAuthenticated && profile?.id) {
      if (favoritesLoadedForUser.current !== profile.id) {
        fetchFavorites();
      }
    } else if (!authLoading && !isAuthenticated) {
      favoritesLoadedForUser.current = null;
    }
  }, [authLoading, isAuthenticated, profile, getAccessTokenSilently]);

  // Save guest favorites to localStorage and restore them on logout
  useEffect(() => {
    if (isAuthenticated) {
      wasAuthenticated.current = true;
      return;
    }

    // Detect when the user logs out
    if (wasAuthenticated.current) {
      wasAuthenticated.current = false;

      // Restore guest favorites
      const savedFavorites = localStorage.getItem("favorites");
      setFavorites(savedFavorites ? JSON.parse(savedFavorites) : []);

      // Restore guest settings
      const savedDarkMode = localStorage.getItem("darkMode");
      const savedGridSize = localStorage.getItem("gridSize");

      setDarkMode(savedDarkMode === "true");

      setGridSize(
        ["small", "medium", "large"].includes(savedGridSize)
          ? savedGridSize
          : "medium",
      );

      favoritesLoadedForUser.current = null;
      return;
    }

    // Save favorites only when using the app as a guest
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites, isAuthenticated]);

  // Add or remove a game from the favorites list
  function toggleFavorite(gameId) {
    setFavorites((prevFavorites) =>
      prevFavorites.includes(gameId)
        ? prevFavorites.filter((id) => id !== gameId)
        : [...prevFavorites, gameId],
    );
  }

  // Save the authenticated user's favorites to Neon
  useEffect(() => {
    async function saveFavorites() {
      try {
        const token = await getAccessTokenSilently();

        const response = await fetch("/api/favorites", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ favorites }),
        });

        if (!response.ok) {
          throw new Error("Failed to save user favorites");
        }

        favoritesSyncedWithNeon.current = JSON.stringify(favorites);

        console.log("Favorites saved to Neon");
      } catch (error) {
        console.error("Error saving user favorites:", error);
      }
    }

    if (
      isAuthenticated &&
      profile?.id &&
      favoritesLoadedForUser.current === profile.id &&
      favoritesSyncedWithNeon.current !== JSON.stringify(favorites)
    ) {
      saveFavorites();
    }
  }, [favorites, isAuthenticated, profile, getAccessTokenSilently]);

  return (
    <div
      className={`flex min-h-screen ${darkMode ? "bg-black" : "bg-gray-100"}`}
    >
      {/* Sidebar stays visible across application pages */}
      <Sidebar
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onNavigate={() => setSelectedGame(null)}
        gridSize={gridSize}
        setGridSize={setGridSize}
      />

      {/* Main page content */}
      <main className="min-w-0 flex-1">
        <div className="w-full px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10">
          {selectedGame ? (
            // Display the selected game's details
            <GameDetails
              game={selectedGame}
              onBack={() => setSelectedGame(null)}
              darkMode={darkMode}
            />
          ) : (
            // Display the current application page
            <Routes>
              {/* Home page */}
              <Route
                path="/"
                element={
                  <Home
                    games={games}
                    loading={loading}
                    error={error}
                    favorites={favorites}
                    toggleFavorite={toggleFavorite}
                    darkMode={darkMode}
                    setSelectedGame={setSelectedGame}
                    gridSize={gridSize}
                    displayName={profile?.display_name}
                  />
                }
              />

              {/* Explore page */}
              <Route
                path="/explore"
                element={
                  <Explore
                    games={games}
                    loading={loading}
                    error={error}
                    favorites={favorites}
                    toggleFavorite={toggleFavorite}
                    darkMode={darkMode}
                    setSelectedGame={setSelectedGame}
                    gridSize={gridSize}
                    setGridSize={setGridSize}
                  />
                }
              />
              <Route
                path="/favorites"
                element={
                  <Favorites
                    games={games}
                    loading={loading}
                    error={error}
                    favorites={favorites}
                    toggleFavorite={toggleFavorite}
                    darkMode={darkMode}
                    setSelectedGame={setSelectedGame}
                    gridSize={gridSize}
                    setGridSize={setGridSize}
                  />
                }
              />
            </Routes>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
