import { Heart } from "lucide-react";
import GameGrid from "../components/games/GameGrid";
import getCountMessage from "../utils/getCountMessage";

function getFavoriteGames(games, favorites) {
  return games.filter((game) => favorites.includes(game.id));
}

function Favorites({
  games = [],
  loading,
  error,
  favorites = [],
  toggleFavorite,
  darkMode,
  setSelectedGame,
  gridSize,
}) {
  const favoriteGames = getFavoriteGames(games, favorites);

  const gameCountMessage = getCountMessage(
    favoriteGames.length,
    "favorite",
    "favorites",
    "No favorites yet",
  );

  return (
    <>
      <div
        className={`mb-8 flex items-center gap-5 rounded-2xl border p-6 sm:p-8 ${
          darkMode
            ? "border-[#34363b] bg-[#1e1f22]"
            : "border-gray-200 bg-white"
        }`}
      >
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-violet-600">
          <Heart size={32} className="text-white" fill="currentColor" />
        </div>

        <div>
          <h1
            className={`text-3xl font-bold ${
              darkMode ? "text-white" : "text-gray-900"
            }`}
          >
            Your Favorites
          </h1>

          <p className={`mt-1 ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
            Your saved games, all in one place.
          </p>

          <p
            className={`mt-3 text-sm font-medium ${
              darkMode ? "text-violet-400" : "text-violet-700"
            }`}
          >
            {gameCountMessage}
          </p>
        </div>
      </div>

      {!loading && !error && favoriteGames.length === 0 ? (
        <div className="flex min-h-[calc(100vh-24rem)] flex-col items-center justify-center px-6 text-center">
          <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-violet-500/10">
            <Heart
              size={40}
              className={darkMode ? "text-violet-400" : "text-violet-600"}
            />
          </div>

          <h2
            className={`text-xl font-semibold ${
              darkMode ? "text-white" : "text-gray-900"
            }`}
          >
            You haven't added any favorites yet.
          </h2>

          <p
            className={`mt-2 max-w-md ${
              darkMode ? "text-gray-400" : "text-gray-500"
            }`}
          >
            Explore games and tap the heart to save one here.
          </p>
        </div>
      ) : (
        <GameGrid
          darkMode={darkMode}
          loading={loading}
          error={error}
          filteredGames={favoriteGames}
          favorites={favorites}
          toggleFavorite={toggleFavorite}
          setSelectedGame={setSelectedGame}
          gridSize={gridSize}
        />
      )}
    </>
  );
}

export default Favorites;
