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
  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={onToggle}
        className={`flex h-10 w-10 items-center justify-center rounded-lg transition ${
          isOpen
            ? "bg-brand-subtle text-brand"
            : "text-secondary hover-bg-surface"
        }`}
        aria-label="Settings"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <Settings size={20} />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-12 z-50 w-64 rounded-xl border border-default bg-surface p-4 text-primary shadow-xl">
          {/* Settings heading */}
          <div className="mb-4 flex items-center justify-center gap-2">
            <Settings size={17} className="text-brand" />
            <h3 className="text-sm font-semibold">Settings</h3>
          </div>

          {/* Appearance */}
          <div className="mb-3 border-t border-default pt-3">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
              Appearance
            </p>

            <button
              type="button"
              onClick={onToggleDarkMode}
              className="flex w-full items-center justify-between rounded-lg px-2 py-2 transition hover-bg-surface"
            >
              <div className="flex items-center gap-3">
                {darkMode ? (
                  <Moon size={17} className="text-secondary" />
                ) : (
                  <Sun size={17} className="text-warning" />
                )}
                <span className="text-sm">Dark Mode</span>
              </div>

              <div
                className={`relative h-5 w-9 rounded-full transition ${
                  darkMode ? "bg-primary" : "bg-surface-secondary"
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
          <div className="border-t border-default pt-3">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
              Grid Size
            </p>

            <GridSizeSelector
              gridSize={gridSize}
              onGridSizeChange={setGridSize}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default SettingsDropdown;
