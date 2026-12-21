import { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";

// Shared components
import TopBar from "./components/navigation/TopBar";
import Sidebar from "./components/navigation/Sidebar";
import GameDetails from "./components/GameDetails/GameDetails";
import LoadingScreen from "./components/LoadingScreen";

// Page components
import Home from "./pages/Home";
import Explore from "./pages/Explore";
import Favorites from "./pages/Favorites";

// Custom hooks
import useAuthProfile from "./hooks/useAuthProfile";
import useUserSettings from "./hooks/useUserSettings";
import useFavorites from "./hooks/useFavorites";
import useGames from "./hooks/useGames";

function App() {
  // ============================================================
  // 1. External hooks and application context
  // ============================================================

  const navigate = useNavigate();
  const location = useLocation();

  const {
    isLoading: authLoading,
    isAuthenticated,
    user,
    getAccessTokenSilently,
  } = useAuth0();

  // ============================================================
  // 2. Application state
  // ============================================================

  // Tracks whether the user was authenticated during the previous render.
  const [wasAuthenticated, setWasAuthenticated] = useState(isAuthenticated);

  // Stores the currently selected game.
  const [selectedGame, setSelectedGame] = useState(null);

  // Stores global search and genre filter values.
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");

  // Stores the sidebar's collapsed state.
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    return localStorage.getItem("sidebarCollapsed") === "true";
  });

  // Controls whether the application loading screen is displayed.
  const [showLoadingScreen, setShowLoadingScreen] = useState(false);

  // ============================================================
  // 3. Custom hooks
  // ============================================================

  // Load the authenticated user's profile.
  const { profile, profileAuth0Id } = useAuthProfile({
    authLoading,
    isAuthenticated,
    user,
    getAccessTokenSilently,
  });

  // Load and synchronize the user's preferences.
  const {
    darkMode,
    setDarkMode,
    gridSize,
    setGridSize,
    settingsLoadedForUser,
    setSettingsLoadedForUser,
  } = useUserSettings({
    authLoading,
    isAuthenticated,
    user,
    profile,
    profileAuth0Id,
    getAccessTokenSilently,
    wasAuthenticated,
  });

  // Load and synchronize the user's favorites.
  const {
    favorites,
    setFavorites,
    toggleFavorite,
    favoritesLoadedForUser,
    setFavoritesLoadedForUser,
  } = useFavorites({
    authLoading,
    isAuthenticated,
    user,
    profile,
    profileAuth0Id,
    getAccessTokenSilently,
  });

  // Fetch the game library and selected game's details.
  const { games, loading, error, gameDetails, detailsLoading, detailsError } =
    useGames({
      selectedGame,
    });

  // ============================================================
  // 4. Event handlers
  // ============================================================

  // Update the global search text as the user types.
  function handleSearchChange(value) {
    setSearchTerm(value);
  }

  // Navigate to Explore when the user submits a non-empty search.
  function handleSearchSubmit() {
    if (!searchTerm.trim()) return;

    setSelectedGame(null);

    if (location.pathname !== "/explore") {
      navigate("/explore");
    }
  }

  // ============================================================
  // 5. Guest preferences and local storage
  // ============================================================

  // Save the sidebar preference locally for all users.
  useEffect(() => {
    if (!authLoading) {
      localStorage.setItem("sidebarCollapsed", sidebarCollapsed);
    }
  }, [sidebarCollapsed, authLoading]);

  // Handle guest data persistence and restore guest preferences after logout.
  useEffect(() => {
    // Detect when a guest signs in.
    if (isAuthenticated) {
      if (!wasAuthenticated) {
        const timer = setTimeout(() => {
          setWasAuthenticated(true);
        }, 0);

        return () => clearTimeout(timer);
      }

      return;
    }

    // Detect when an authenticated user logs out.
    if (wasAuthenticated) {
      const timer = setTimeout(() => {
        // Restore guest favorites.
        const savedFavorites = localStorage.getItem("favorites");
        setFavorites(savedFavorites ? JSON.parse(savedFavorites) : []);

        // Restore guest preferences.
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

        // Reset account loading markers for the next login.
        setSettingsLoadedForUser(null);
        setFavoritesLoadedForUser(null);

        setWasAuthenticated(false);
      }, 0);

      return () => clearTimeout(timer);
    }

    // Save favorites locally when using the application as a guest.
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [
    favorites,
    isAuthenticated,
    wasAuthenticated,
    setFavorites,
    setDarkMode,
    setGridSize,
    setSettingsLoadedForUser,
    setFavoritesLoadedForUser,
  ]);

  // ============================================================
  // 6. Application loading state
  // ============================================================

  // Determine whether authenticated account data is still loading.
  const accountDataLoading =
    isAuthenticated &&
    (profileAuth0Id !== user?.sub ||
      !profile?.id ||
      settingsLoadedForUser !== profile.id ||
      favoritesLoadedForUser !== profile.id);

  // Determine whether guest data is being restored after logout.
  const guestDataLoading = !isAuthenticated && wasAuthenticated;

  // Delay showing the loading screen to prevent brief flashes.
  useEffect(() => {
    const isAppLoading = authLoading || accountDataLoading || guestDataLoading;

    if (isAppLoading) {
      const timer = setTimeout(() => {
        setShowLoadingScreen(true);
      }, 200);

      return () => clearTimeout(timer);
    }

    // Preserve the existing loading-screen transition behavior.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShowLoadingScreen(false);
  }, [authLoading, accountDataLoading, guestDataLoading]);

  // Display the loading screen while authentication or account data loads.
  if (authLoading || accountDataLoading || guestDataLoading) {
    return showLoadingScreen ? <LoadingScreen /> : null;
  }

  // ============================================================
  // 7. Application layout and routing
  // ============================================================

  return (
    <div
      className={`flex min-h-screen ${darkMode ? "bg-black" : "bg-gray-100"}`}
    >
      {/* Sidebar navigation */}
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
            {/* Display the selected game's details instead of the page routes. */}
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
                      displayName={
                        isAuthenticated ? profile?.display_name : undefined
                      }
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
                      searchTerm={searchTerm}
                      selectedGenre={selectedGenre}
                    />
                  }
                />

                {/* Favorites page */}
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
