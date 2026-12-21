import { useState } from "react";

import GameCard from "./GameCard";

const CARDS_PER_PAGE = 24;

const GRID_SIZE_CLASSES = {
  small: "grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))]",
  medium: "grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))]",
  large: "grid-cols-[repeat(auto-fill,minmax(min(100%,360px),1fr))]",
};

// Shared styling for pagination buttons.
function getPaginationButtonClass(isDisabled, darkMode) {
  const baseClasses =
    "w-28 rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500";

  if (isDisabled) {
    return `${baseClasses} cursor-not-allowed ${
      darkMode ? "bg-[#1e1f22] text-gray-600" : "bg-gray-100 text-gray-400"
    }`;
  }

  return `${baseClasses} border ${
    darkMode
      ? "border-[#34363b] bg-[#1e1f22] text-white hover:border-violet-500 hover:bg-violet-500/10"
      : "border-gray-300 bg-white text-gray-900 hover:border-violet-600 hover:bg-violet-50 hover:text-violet-700"
  }`;
}

function GameGrid({
  darkMode,
  loading,
  error,
  filteredGames = [],
  favorites = [],
  setSelectedGame,
  toggleFavorite,
  gridSize = "medium",
  emptyMessage = "No games found. Try adjusting your search or filters.",
}) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(filteredGames.length / CARDS_PER_PAGE);

  // Keep the displayed page within the available page range.
  const safeCurrentPage = Math.min(currentPage, Math.max(totalPages, 1));

  const startIndex = (safeCurrentPage - 1) * CARDS_PER_PAGE;
  const currentGames = filteredGames.slice(
    startIndex,
    startIndex + CARDS_PER_PAGE,
  );

  const gridClass = GRID_SIZE_CLASSES[gridSize] || GRID_SIZE_CLASSES.medium;

  const previousDisabled = safeCurrentPage === 1;
  const nextDisabled = safeCurrentPage === totalPages;

  return (
    <>
      {/* Error message */}
      {error && (
        <p
          className={`mt-6 max-w-sm rounded-lg p-4 ${
            darkMode ? "bg-red-950 text-red-300" : "bg-red-100 text-red-700"
          }`}
        >
          {error}
        </p>
      )}

      {/* Loading message */}
      {loading && (
        <p className={`mt-6 ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
          Loading games...
        </p>
      )}

      {/* Empty results message */}
      {!loading && !error && filteredGames.length === 0 && (
        <p className={`mt-6 ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
          {emptyMessage}
        </p>
      )}

      {/* Game card grid */}
      {!loading && !error && (
        <section
          style={{ overflowAnchor: "none" }}
          className={`mt-6 grid ${gridClass} gap-x-6 gap-y-8`}
        >
          {currentGames.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              onSelect={setSelectedGame}
              darkMode={darkMode}
              isFavorite={favorites.includes(game.id)}
              onToggleFavorite={() => toggleFavorite(game.id)}
            />
          ))}
        </section>
      )}

      {/* Pagination controls */}
      {!loading && !error && totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
            disabled={previousDisabled}
            className={getPaginationButtonClass(previousDisabled, darkMode)}
          >
            Previous
          </button>

          <span
            className={`text-sm font-medium ${
              darkMode ? "text-gray-300" : "text-gray-700"
            }`}
          >
            Page {safeCurrentPage} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() =>
              setCurrentPage((page) => Math.min(totalPages, page + 1))
            }
            disabled={nextDisabled}
            className={getPaginationButtonClass(nextDisabled, darkMode)}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}

export default GameGrid;
