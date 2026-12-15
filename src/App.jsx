import { useState, useEffect, useRef } from "react";

import { useAuth0 } from "@auth0/auth0-react";

import TopBar from "./components/TopBar";
import Sidebar from "./components/Sidebar";
import GameDetails from "./components/GameDetails";
import LoadingScreen from "./components/LoadingScreen";

// React Router components
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";

// Page components
import Home from "./pages/Home";
import Explore from "./pages/Explore";
import Favorites from "./pages/Favorites";

function App() {
  const navigate = useNavigate();
  const location = useLocation();

  // Auth0 authentication information
  const {
    isLoading: authLoading,
    isAuthenticated,
    user,
    getAccessTokenSilently,
  } = useAuth0();

  // Authenticated user's database profile
  const [profile, setProfile] = useState(null);
  const [profileAuth0Id, setProfileAuth0Id] = useState(null);

  // Track which user's settings have already been loaded
  const [settingsLoadedForUser, setSettingsLoadedForUser] = useState(null);

  // Track which user's favorites have already been loaded
  const [favoritesLoadedForUser, setFavoritesLoadedForUser] = useState(null);

  // Track the favorites currently synchronized with Neon
  const favoritesSyncedWithNeon = useRef(null);

  // Track whether the user was previously authenticated
  const [wasAuthenticated, setWasAuthenticated] = useState(isAuthenticated);

  // Fetch the authenticated user's profile from the backend
  useEffect(() => {
    let active = true;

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

        if (active) {
          setProfile(data);
          setProfileAuth0Id(user.sub);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);

        if (active) {
          setProfile(null);
          setProfileAuth0Id(null);
        }
      }
    }

    if (!authLoading && isAuthenticated && user?.sub) {
      fetchProfile();
    }

    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated, user?.sub, getAccessTokenSilently]);

  // Shared Game data
  const [games, setGames] = useState([]);

  // Global game search state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");

  // Update the global search text as the user types
  function handleSearchChange(value) {
    setSearchTerm(value);
  }

  // Navigate to Explore when the user submits a search
  function handleSearchSubmit() {
    if (!searchTerm.trim()) return;

    setSelectedGame(null);

    if (location.pathname !== "/explore") {
      navigate("/explore");
    }
  }

  // Selected game and API loading/error state
  const [selectedGame, setSelectedGame] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Detailed game data and its loading/error states
  const [gameDetails, setGameDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // Control when the loading screen becomes visible
  const [showLoadingScreen, setShowLoadingScreen] = useState(false);

  // Sidebar state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    return localStorage.getItem("sidebarCollapsed") === "true";
  });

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

        setSettingsLoadedForUser(profile.id);
      } catch (error) {
        console.error("Error fetching user settings:", error);
      }
    }

    if (
      !authLoading &&
      isAuthenticated &&
      profileAuth0Id === user?.sub &&
      profile?.id &&
      settingsLoadedForUser !== profile.id
    ) {
      fetchSettings();
    }
  }, [
    authLoading,
    isAuthenticated,
    user?.sub,
    profile,
    profileAuth0Id,
    getAccessTokenSilently,
    darkMode,
    gridSize,
    settingsLoadedForUser,
  ]);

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

  // Fetch detailed information when a game is selected
  useEffect(() => {
    if (!selectedGame) {
      setGameDetails(null);
      setDetailsError("");
      return;
    }

    const controller = new AbortController();

    async function fetchGameDetails() {
      setDetailsLoading(true);
      setDetailsError("");
      setGameDetails(null);

      try {
        const response = await fetch(`/api/games/${selectedGame.id}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to fetch game details");
        }

        const data = await response.json();

        setGameDetails(data);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Error fetching game details:", error);
          setDetailsError("Unable to load game details. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setDetailsLoading(false);
        }
      }
    }

    fetchGameDetails();

    return () => {
      controller.abort();
    };
  }, [selectedGame]);

  // Save dark mode preference for guests only
  useEffect(() => {
    if (!authLoading && !isAuthenticated && !wasAuthenticated) {
      localStorage.setItem("darkMode", darkMode);
    }
  }, [darkMode, authLoading, isAuthenticated, wasAuthenticated]);

  // Save grid size preference for guests only
  useEffect(() => {
    if (!authLoading && !isAuthenticated && !wasAuthenticated) {
      localStorage.setItem("gridSize", gridSize);
    }
  }, [gridSize, authLoading, isAuthenticated, wasAuthenticated]);

  // Save sidebar preference locally
  useEffect(() => {
    if (!authLoading) {
      localStorage.setItem("sidebarCollapsed", sidebarCollapsed);
    }
  }, [sidebarCollapsed, authLoading]);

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
      } catch (error) {
        console.error("Error saving user settings:", error);
      }
    }

    // Only save after this user's settings have finished loading
    if (
      isAuthenticated &&
      profileAuth0Id === user?.sub &&
      profile?.id &&
      settingsLoadedForUser === profile.id
    ) {
      saveSettings();
    }
  }, [
    darkMode,
    gridSize,
    isAuthenticated,
    user?.sub,
    profile,
    profileAuth0Id,
    getAccessTokenSilently,
    settingsLoadedForUser,
  ]);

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

        setFavoritesLoadedForUser(profile.id);
      } catch (error) {
        console.error("Error fetching user favorites:", error);
      }
    }

    if (
      !authLoading &&
      isAuthenticated &&
      profileAuth0Id === user?.sub &&
      profile?.id &&
      favoritesLoadedForUser !== profile.id
    ) {
      fetchFavorites();
    }
  }, [
    authLoading,
    isAuthenticated,
    user?.sub,
    profile,
    profileAuth0Id,
    getAccessTokenSilently,
    favoritesLoadedForUser,
  ]);

  // Save guest favorites to localStorage and restore them on logout
  useEffect(() => {
    if (isAuthenticated) {
      if (!wasAuthenticated) {
        const timer = setTimeout(() => {
          setWasAuthenticated(true);
        }, 0);

        return () => clearTimeout(timer);
      }

      return;
    }

    // Detect when the user logs out
    if (wasAuthenticated) {
      const timer = setTimeout(() => {
        // Restore guest favorites
        const savedFavorites = localStorage.getItem("favorites");
        setFavorites(savedFavorites ? JSON.parse(savedFavorites) : []);

        // Restore guest settings
        const savedDarkMode = localStorage.getItem("darkMode");
        const savedGridSize = localStorage.getItem("gridSize");
        const savedSidebarCollapsed = localStorage.getItem("sidebarCollapsed");

        setDarkMode(savedDarkMode === "true");

        setGridSize(
          ["small", "medium", "large"].includes(savedGridSize)
            ? savedGridSize
            : "medium",
        );

        setSidebarCollapsed(savedSidebarCollapsed === "true");

        // Reset account loading markers for the next login
        setSettingsLoadedForUser(null);
        setFavoritesLoadedForUser(null);

        setWasAuthenticated(false);
      }, 0);

      return () => clearTimeout(timer);
    }

    // Save favorites only when using the app as a guest
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites, isAuthenticated, wasAuthenticated]);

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
      } catch (error) {
        console.error("Error saving user favorites:", error);
      }
    }

    if (
      isAuthenticated &&
      profileAuth0Id === user?.sub &&
      profile?.id &&
      favoritesLoadedForUser === profile.id &&
      favoritesSyncedWithNeon.current !== JSON.stringify(favorites)
    ) {
      saveFavorites();
    }
  }, [
    favorites,
    isAuthenticated,
    user?.sub,
    profile,
    profileAuth0Id,
    getAccessTokenSilently,
    favoritesLoadedForUser,
  ]);

  // Check whether the authenticated user's data has finished loading
  const accountDataLoading =
    isAuthenticated &&
    (profileAuth0Id !== user?.sub ||
      !profile?.id ||
      settingsLoadedForUser !== profile.id ||
      favoritesLoadedForUser !== profile.id);

  // Check whether the app is still restoring guest data after logout
  const guestDataLoading = !isAuthenticated && wasAuthenticated;

  // Delay showing the loading screen to prevent brief flashes
  useEffect(() => {
    const isAppLoading = authLoading || accountDataLoading || guestDataLoading;

    if (isAppLoading) {
      const timer = setTimeout(() => {
        setShowLoadingScreen(true);
      }, 200);

      return () => clearTimeout(timer);
    }

    // Preserve the original loading-screen transition behavior.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShowLoadingScreen(false);
  }, [authLoading, accountDataLoading, guestDataLoading]);

  if (authLoading || accountDataLoading || guestDataLoading) {
    return showLoadingScreen ? <LoadingScreen /> : null;
  }

  return (
    <div
      className={`flex min-h-screen ${darkMode ? "bg-black" : "bg-gray-100"}`}
    >
      {/* Sidebar */}
      <Sidebar
        darkMode={darkMode}
        onNavigate={() => setSelectedGame(null)}
        collapsed={sidebarCollapsed}
      />

      {/* Main application area */}
      <div className="min-w-0 flex-1">
        <TopBar
          darkMode={darkMode}
          onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          gridSize={gridSize}
          setGridSize={setGridSize}
          searchTerm={searchTerm}
          onSearchChange={handleSearchChange}
          onSearchSubmit={handleSearchSubmit}
          games={games}
          selectedGenre={selectedGenre}
          setSelectedGenre={setSelectedGenre}
        />

        <main className="min-w-0">
          <div
            className={
              selectedGame
                ? "w-full"
                : "w-full px-4 py-6 sm:px-6 sm:py-8 lg:px-8 xl:px-10"
            }
          >
            {selectedGame ? (
              detailsLoading ? (
                <div className="flex min-h-[400px] items-center justify-center">
                  <p className="text-gray-400">Loading game details...</p>
                </div>
              ) : detailsError ? (
                <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
                  <p className="text-red-500">{detailsError}</p>

                  <button
                    onClick={() => setSelectedGame(null)}
                    className="rounded-lg bg-violet-600 px-4 py-2 text-white transition hover:bg-violet-700"
                  >
                    Back to Games
                  </button>
                </div>
              ) : gameDetails ? (
                <GameDetails
                  game={gameDetails}
                  onBack={() => setSelectedGame(null)}
                  darkMode={darkMode}
                  isFavorite={favorites.includes(gameDetails.id)}
                  onToggleFavorite={() => toggleFavorite(gameDetails.id)}
                />
              ) : null
            ) : (
              <Routes>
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
                      displayName={
                        isAuthenticated ? profile?.display_name : undefined
                      }
                    />
                  }
                />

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
                      searchTerm={searchTerm}
                      selectedGenre={selectedGenre}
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
    </div>
  );
}

export default App;
