import { Settings, Moon, Sun } from "lucide-react";
import GridSizeSelector from "./GridSizeSelector";

function SettingsDropdown({
  darkMode,
  onToggleDarkMode,
  gridSize,
  setGridSize,
  isOpen,
  onToggle,
  containerRef,
}) {
  const surfaceClass = darkMode
    ? "border-[#34363b] bg-[#1e1f22] text-white"
    : "border-gray-200 bg-white text-gray-900";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={onToggle}
        className={`flex h-10 w-10 items-center justify-center rounded-lg transition ${
          isOpen
            ? "bg-violet-500/10 text-violet-500"
            : darkMode
              ? "text-gray-300 hover:bg-[#1e1f22]"
              : "text-gray-600 hover:bg-gray-100"
        }`}
        aria-label="Settings"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <Settings size={20} />
      </button>

      {isOpen && (
        <div
          className={`absolute right-0 top-12 z-50 w-64 rounded-xl border p-4 shadow-xl ${surfaceClass}`}
        >
          {/* Settings heading */}
          <div className="mb-4 flex items-center justify-center gap-2">
            <Settings size={17} className="text-violet-500" />
            <h3 className="text-sm font-semibold">Settings</h3>
          </div>

          {/* Appearance */}
          <div
            className={`mb-3 border-t pt-3 ${
              darkMode ? "border-[#34363b]" : "border-gray-200"
            }`}
          >
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
              Appearance
            </p>

            <button
              type="button"
              onClick={onToggleDarkMode}
              className={`flex w-full items-center justify-between rounded-lg px-2 py-2 transition ${
                darkMode ? "hover:bg-[#292a2e]" : "hover:bg-gray-100"
              }`}
            >
              <div className="flex items-center gap-3">
                {darkMode ? (
                  <Moon size={17} className="text-gray-400" />
                ) : (
                  <Sun size={17} className="text-amber-500" />
                )}
                <span className="text-sm">Dark Mode</span>
              </div>

              <div
                className={`relative h-5 w-9 rounded-full transition ${
                  darkMode ? "bg-violet-600" : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${
                    darkMode ? "left-[18px]" : "left-0.5"
                  }`}
                />
              </div>
            </button>
          </div>

          {/* Grid size */}
          <div
            className={`border-t pt-3 ${
              darkMode ? "border-[#34363b]" : "border-gray-200"
            }`}
          >
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
              Grid Size
            </p>

            <GridSizeSelector
              gridSize={gridSize}
              onGridSizeChange={setGridSize}
              darkMode={darkMode}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default SettingsDropdown;
