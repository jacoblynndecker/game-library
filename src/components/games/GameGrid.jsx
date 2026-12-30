import { useState } from "react";

import GameCard from "./GameCard";

const CARDS_PER_PAGE = 24;

const GRID_SIZE_CLASSES = {
  small: "grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))]",
  medium: "grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))]",
  large: "grid-cols-[repeat(auto-fill,minmax(min(100%,360px),1fr))]",
};

// Shared styling for pagination buttons.
function getPaginationButtonClass(isDisabled) {
  const baseClasses =
    "w-28 rounded-lg border border-default px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]";

  if (isDisabled) {
    return `${baseClasses} cursor-not-allowed bg-surface-secondary text-muted`;
  }

  return `${baseClasses} bg-surface text-primary hover:border-[var(--color-primary)] hover:bg-brand-subtle hover:text-brand`;
}

function GameGrid({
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
        <p className="mt-6 max-w-sm rounded-lg bg-[color-mix(in_srgb,var(--color-danger)_12%,transparent)] p-4 text-danger">
          {error}
        </p>
      )}

      {/* Loading message */}
      {loading && <p className="mt-6 text-secondary">Loading games...</p>}

      {/* Empty results message */}
      {!loading && !error && filteredGames.length === 0 && (
        <p className="mt-6 text-secondary">{emptyMessage}</p>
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
            className={getPaginationButtonClass(previousDisabled)}
          >
            Previous
          </button>

          <span className="text-sm font-medium text-secondary">
            Page {safeCurrentPage} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() =>
              setCurrentPage((page) => Math.min(totalPages, page + 1))
            }
            disabled={nextDisabled}
            className={getPaginationButtonClass(nextDisabled)}
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}

export default GameGrid;
