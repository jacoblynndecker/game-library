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

  const [wasAuthenticated, setWasAuthenticated] = useState(isAuthenticated);
  const [selectedGame, setSelectedGame] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");

  const [explorePage, setExplorePage] = useState(1);
  const [favoritesPage, setFavoritesPage] = useState(1);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    return localStorage.getItem("sidebarCollapsed") === "true";
  });

  const [showLoadingScreen, setShowLoadingScreen] = useState(false);

  // ============================================================
  // 3. Custom hooks
  // ============================================================

  const { profile, profileAuth0Id } = useAuthProfile({
    authLoading,
    isAuthenticated,
    user,
    getAccessTokenSilently,
  });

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

  const { games, loading, error, gameDetails, detailsLoading, detailsError } =
    useGames({
      selectedGame,
    });

  // ============================================================
  // 3.1 Global theme
  // ============================================================

  useEffect(() => {
    const root = document.documentElement;

    root.classList.toggle("dark", darkMode);
    root.classList.toggle("light", !darkMode);
  }, [darkMode]);

  // ============================================================
  // 4. Event handlers
  // ============================================================

  function handleSearchChange(value) {
    setSearchTerm(value);
    setExplorePage(1);
  }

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

  useEffect(() => {
    if (!authLoading) {
      localStorage.setItem("sidebarCollapsed", sidebarCollapsed);
    }
  }, [sidebarCollapsed, authLoading]);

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

    if (wasAuthenticated) {
      const timer = setTimeout(() => {
        const savedFavorites = localStorage.getItem("favorites");
        setFavorites(savedFavorites ? JSON.parse(savedFavorites) : []);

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

        setSettingsLoadedForUser(null);
        setFavoritesLoadedForUser(null);

        setWasAuthenticated(false);
      }, 0);

      return () => clearTimeout(timer);
    }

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

  const accountDataLoading =
    isAuthenticated &&
    (profileAuth0Id !== user?.sub ||
      !profile?.id ||
      settingsLoadedForUser !== profile.id ||
      favoritesLoadedForUser !== profile.id);

  const guestDataLoading = !isAuthenticated && wasAuthenticated;

  const isAppLoading = authLoading || accountDataLoading || guestDataLoading;

  if (isAppLoading) {
    return <LoadingScreen />;
  }

  // ============================================================
  // 7. Application layout and routing
  // ============================================================

  return (
    <div className="flex min-h-screen">
      <Sidebar
        onNavigate={() => setSelectedGame(null)}
        collapsed={sidebarCollapsed}
      />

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
          setSelectedGenre={(genre) => {
            setSelectedGenre(genre);
            setExplorePage(1);
          }}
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
                  <p className="text-secondary">Loading game details...</p>
                </div>
              ) : detailsError ? (
                <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
                  <p className="text-danger">{detailsError}</p>

                  <button
                    onClick={() => setSelectedGame(null)}
                    className="btn btn-primary"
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
                      setSelectedGame={setSelectedGame}
                      gridSize={gridSize}
                      searchTerm={searchTerm}
                      selectedGenre={selectedGenre}
                      currentPage={explorePage}
                      setCurrentPage={setExplorePage}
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
                      setSelectedGame={setSelectedGame}
                      gridSize={gridSize}
                      setGridSize={setGridSize}
                      currentPage={favoritesPage}
                      setCurrentPage={setFavoritesPage}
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
