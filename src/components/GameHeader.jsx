import { Sun, Moon } from "lucide-react";

function GameHeader({
  darkMode, 
  onToggleDarkMode 
}) {

  return (
    <>
      {/* Page header */}
      <div className="flex items-center justify-between gap-4">
        <h1
          className={`text-3xl sm:text-4xl font-bold tracking-tight ${
            darkMode ? "text-white" : "text-gray-900"
          }`}
        >
          Game Catalog
        </h1>

        {/* Dark mode toggle */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleDarkMode}
            aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`}
            className={`relative h-8 w-13 rounded-full transition-colors ${
              darkMode ? "bg-violet-500" : "bg-gray-400"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-white text-gray-700 shadow-sm transition-transform ${
                darkMode ? "translate-x-5" : "translate-x-0"
              }`}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </span>
          </button>

          <span
            className={`text-sm font-medium ${
              darkMode ? "text-gray-300" : "text-gray-700"
            }`}
          >
            {darkMode ? "Light mode" : "Dark mode"}
          </span>
        </div>
      </div>

      {/* Page subtitle */}
      <p
        className={`mt-3 mb-8 text-sm sm:text-base ${
          darkMode ? "text-gray-400" : "text-gray-600"
        }`}
      >
        Explore games and find your next favorite.
      </p>
    </>
  );
}

export default GameHeader;