import { useEffect, useRef, useState } from "react";

import GameCard from "./GameCard";

const ROWS_PER_PAGE = 4;
const GRID_GAP = 24;

const CARD_MIN_WIDTHS = {
  small: 220,
  medium: 290,
  large: 360,
};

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
  currentPage,
  setCurrentPage,
}) {
  const gridRef = useRef(null);

  // Fallback state until pagination is controlled by the parent.
  const [internalPage, setInternalPage] = useState(1);
  const [columnCount, setColumnCount] = useState(1);

  const activePage = currentPage ?? internalPage;
  const updatePage = setCurrentPage ?? setInternalPage;

  const minCardWidth = CARD_MIN_WIDTHS[gridSize] ?? CARD_MIN_WIDTHS.medium;

  // Calculate how many cards fit across the available grid width.
  useEffect(() => {
    const gridElement = gridRef.current;

    if (!gridElement) return;

    function updateColumnCount() {
      const gridWidth = gridElement.clientWidth;

      if (!gridWidth) return;

      const columns = Math.max(
        1,
        Math.floor((gridWidth + GRID_GAP) / (minCardWidth + GRID_GAP)),
      );

      setColumnCount(columns);
    }

    updateColumnCount();

    const resizeObserver = new ResizeObserver(updateColumnCount);

    resizeObserver.observe(gridElement);

    return () => resizeObserver.disconnect();
  }, [minCardWidth]);

  // Adjust the number of games to fit four complete rows.
  const cardsPerPage = columnCount * ROWS_PER_PAGE;

  const totalPages = Math.ceil(filteredGames.length / cardsPerPage);

  // Keep the displayed page within the available page range.
  const safeCurrentPage = Math.min(activePage, Math.max(totalPages, 1));

  // Correct the stored page if the available results shrink.
  useEffect(() => {
    if (!loading && activePage !== safeCurrentPage) {
      updatePage(safeCurrentPage);
    }
  }, [loading, activePage, safeCurrentPage, updatePage]);

  const startIndex = (safeCurrentPage - 1) * cardsPerPage;

  const currentGames = filteredGames.slice(
    startIndex,
    startIndex + cardsPerPage,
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
          ref={gridRef}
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
            onClick={() => updatePage((page) => Math.max(1, page - 1))}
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
            onClick={() => updatePage((page) => Math.min(totalPages, page + 1))}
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
