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
  setSelectedGame,
  gridSize,
  currentPage,
  setCurrentPage,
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
      <div className="mb-8 flex items-center gap-5 rounded-2xl border border-default bg-surface p-6 sm:p-8">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary">
          <Heart size={32} className="text-white" fill="currentColor" />
        </div>

        <div>
          <h1 className="text-3xl font-bold text-primary">Your Favorites</h1>

          <p className="mt-1 text-secondary">
            Your saved games, all in one place.
          </p>

          <p className="mt-3 text-sm font-medium text-brand">
            {gameCountMessage}
          </p>
        </div>
      </div>

      {!loading && !error && favoriteGames.length === 0 ? (
        <div className="flex min-h-[calc(100vh-24rem)] flex-col items-center justify-center px-6 text-center">
          <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-brand-subtle">
            <Heart size={40} className="text-brand" />
          </div>

          <h2 className="text-xl font-semibold text-primary">
            You haven't added any favorites yet.
          </h2>

          <p className="mt-2 max-w-md text-secondary">
            Explore games and tap the heart to save one here.
          </p>
        </div>
      ) : (
        <GameGrid
          loading={loading}
          error={error}
          filteredGames={favoriteGames}
          favorites={favorites}
          toggleFavorite={toggleFavorite}
          setSelectedGame={setSelectedGame}
          gridSize={gridSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      )}
    </>
  );
}

export default Favorites;
