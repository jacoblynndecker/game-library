import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal, ChevronDown, Check, RotateCcw } from "lucide-react";

// Build a unique, alphabetically sorted genre list.
function getGenres(games = []) {
  const uniqueGenres = new Set(games.map((game) => game.genre).filter(Boolean));

  return ["All", ...[...uniqueGenres].sort((a, b) => a.localeCompare(b))];
}

function Filters({
  games = [],
  searchTerm = "",
  selectedGenre,
  setSelectedGenre,
  onReset,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isGenreOpen, setIsGenreOpen] = useState(false);

  const dropdownRef = useRef(null);

  const genres = getGenres(games);

  const closeDropdowns = () => {
    setIsOpen(false);
    setIsGenreOpen(false);
  };

  // Close dropdowns when clicking outside or pressing Escape.
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        closeDropdowns();
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        closeDropdowns();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Count active search and genre filters.
  const activeFilterCount =
    Number(Boolean(searchTerm.trim())) + Number(selectedGenre !== "All");

  return (
    <div ref={dropdownRef} className="shrink-0">
      {/* Filters toggle */}
      <button
        type="button"
        onClick={() => {
          setIsOpen((prev) => !prev);
          setIsGenreOpen(false);
        }}
        className={`relative flex items-center gap-2 rounded-lg border px-3 py-2.5 transition focus:outline-none ${
          isOpen
            ? "border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]"
            : "border-default bg-surface text-secondary hover-bg-surface"
        }`}
        aria-expanded={isOpen}
        aria-controls="filters-panel"
        aria-label="Filters"
      >
        <SlidersHorizontal size={17} />

        <span className="hidden text-sm sm:inline">Filters</span>

        <ChevronDown
          size={15}
          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
        />

        {activeFilterCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs text-white">
            {activeFilterCount}
          </span>
        )}
      </button>

      {/* Expanded filters panel */}
      {isOpen && (
        <div
          id="filters-panel"
          className="absolute left-0 top-full z-50 mt-2 w-full rounded-xl border border-default bg-surface p-4 text-primary shadow-xl"
        >
          {/* Genre filter */}
          <div className="max-w-[200px]">
            <label className="mb-2 block pl-0.5 text-xs font-medium uppercase tracking-wide text-muted">
              Genre
            </label>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsGenreOpen((prev) => !prev)}
                className={`flex w-full items-center justify-between rounded-lg border border-default px-3 py-2.5 text-sm transition ${
                  isGenreOpen
                    ? "border-[var(--color-primary)] ring-1 ring-[var(--color-primary)]"
                    : "bg-surface text-primary hover-bg-surface"
                }`}
                aria-label="Select genre"
                aria-expanded={isGenreOpen}
                aria-controls="genre-options-panel"
              >
                <span>
                  {selectedGenre === "All" ? "All Genres" : selectedGenre}
                </span>

                <ChevronDown
                  size={15}
                  className={`transition-transform ${
                    isGenreOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isGenreOpen && (
                <div
                  id="genre-options-panel"
                  className="absolute left-0 top-full z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-default bg-surface py-1 text-primary shadow-lg"
                  style={{ scrollbarWidth: "none" }}
                >
                  {genres.map((genre) => (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => {
                        setSelectedGenre(genre);
                        setIsGenreOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm transition ${
                        selectedGenre === genre
                          ? "bg-brand-subtle text-brand"
                          : "text-secondary hover-bg-surface"
                      }`}
                    >
                      {genre === "All" ? "All Genres" : genre}

                      {selectedGenre === genre && (
                        <Check size={15} className="text-brand" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Reset filters */}
          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs text-muted">
              {activeFilterCount} active{" "}
              {activeFilterCount === 1 ? "filter" : "filters"}
            </span>

            <button
              type="button"
              onClick={() => {
                onReset();
                closeDropdowns();
              }}
              disabled={activeFilterCount === 0}
              className="flex items-center gap-1.5 rounded-md border border-default bg-surface px-2.5 py-2 text-sm font-medium text-secondary transition hover:border-[var(--color-primary)] hover:bg-brand-subtle hover:text-brand disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={14} />
              Reset Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Filters;
