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
  darkMode,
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

  const surfaceClass = darkMode
    ? "border-[#34363b] bg-[#1e1f22] text-white"
    : "border-gray-200 bg-white text-gray-900";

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
            ? "border-violet-500 ring-2 ring-violet-500"
            : darkMode
              ? "border-[#34363b] bg-[#1e1f22] text-gray-200 hover:bg-[#292a2e]"
              : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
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
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-violet-600 px-1 text-xs text-white">
            {activeFilterCount}
          </span>
        )}
      </button>

      {/* Expanded filters panel */}
      {isOpen && (
        <div
          id="filters-panel"
          className={`absolute left-0 top-full z-50 mt-2 w-full rounded-xl border p-4 shadow-xl ${surfaceClass}`}
        >
          {/* Genre filter */}
          <div className="max-w-[200px]">
            <label className="mb-2 block pl-0.5 text-xs font-medium uppercase tracking-wide text-gray-400">
              Genre
            </label>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsGenreOpen((prev) => !prev)}
                className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-sm transition ${
                  isGenreOpen
                    ? "border-violet-500 ring-1 ring-violet-500"
                    : surfaceClass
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
                  className={`absolute left-0 top-full z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border py-1 shadow-lg ${surfaceClass}`}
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
                          ? "bg-violet-500/10 text-violet-500"
                          : darkMode
                            ? "hover:bg-[#292a2e]"
                            : "hover:bg-gray-100"
                      }`}
                    >
                      {genre === "All" ? "All Genres" : genre}

                      {selectedGenre === genre && (
                        <Check size={15} className="text-violet-500" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Reset filters */}
          <div className="mt-4 flex items-center justify-between">
            <span
              className={`text-xs ${
                darkMode ? "text-gray-400" : "text-gray-500"
              }`}
            >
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
              className={`flex items-center gap-1.5 rounded-md border px-2.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                darkMode
                  ? "border-[#34363b] bg-[#1e1f22] text-gray-300 hover:border-violet-500/60 hover:bg-[#292a2e] hover:text-violet-400"
                  : "border-gray-300 bg-white text-gray-600 hover:border-violet-400 hover:bg-violet-50 hover:text-violet-700"
              }`}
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
