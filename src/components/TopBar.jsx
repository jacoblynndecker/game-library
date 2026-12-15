import { useEffect, useRef, useState } from "react";

import {
  Menu,
  LogIn,
  LogOut,
  UserRound,
  Settings,
  ChevronDown,
  Moon,
  Sun,
  Grid3X3,
  Grid2X2,
  Square,
} from "lucide-react";

import { useAuth0 } from "@auth0/auth0-react";
import { useLocation } from "react-router-dom";

import SearchBar from "./SearchBar";
import AdvancedFilters from "./AdvancedFilters";

function TopBar({
  darkMode,
  onToggleSidebar,
  onToggleDarkMode,
  gridSize,
  setGridSize,
  searchTerm,
  onSearchChange,
  onSearchSubmit,
  games,
  selectedGenre,
  setSelectedGenre,
}) {
  const { isLoading, isAuthenticated, user, loginWithRedirect, logout } =
    useAuth0();

  const location = useLocation();
  const showExploreFilters = location.pathname === "/explore";

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const settingsRef = useRef(null);
  const accountRef = useRef(null);

  // Close menus when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (settingsRef.current && !settingsRef.current.contains(event.target)) {
        setSettingsOpen(false);
      }

      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setAccountOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setSettingsOpen(false);
        setAccountOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const surfaceClass = darkMode
    ? "border-[#34363b] bg-[#1e1f22] text-white"
    : "border-gray-200 bg-white text-gray-900";

  return (
    <header
      className={`sticky top-0 z-40 flex h-[72px] items-center justify-start border-b pl-2 pr-5 transition-colors sm:pl-3 sm:pr-8 ${
        darkMode
          ? "border-[#34363b] bg-black text-white"
          : "border-gray-200 bg-white text-gray-900"
      }`}
    >
      {/* Sidebar toggle */}
      <button
        type="button"
        onClick={onToggleSidebar}
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition ${
          darkMode
            ? "text-gray-300 hover:bg-[#1e1f22]"
            : "text-gray-600 hover:bg-gray-100"
        }`}
        aria-label="Toggle sidebar"
      >
        <Menu size={21} />
      </button>

      {/* Global search and Explore filters */}
      <div className="relative mx-2 flex min-w-0 max-w-4xl flex-1 items-center gap-2 sm:mx-6 sm:gap-3">
        <div className="min-w-0 flex-1">
          <SearchBar
            searchTerm={searchTerm}
            onSearchChange={onSearchChange}
            onSearchSubmit={onSearchSubmit}
            darkMode={darkMode}
          />
        </div>

        {showExploreFilters && (
          <AdvancedFilters
            games={games}
            searchTerm={searchTerm}
            selectedGenre={selectedGenre}
            setSelectedGenre={setSelectedGenre}
            onReset={() => {
              onSearchChange("");
              setSelectedGenre("All");
            }}
            darkMode={darkMode}
          />
        )}
      </div>

      {/* Right-side controls */}
      <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
        {/* Settings dropdown */}
        <div ref={settingsRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setSettingsOpen((prev) => !prev);
              setAccountOpen(false);
            }}
            className={`flex h-10 w-10 items-center justify-center rounded-lg transition ${
              settingsOpen
                ? "bg-violet-500/10 text-violet-500"
                : darkMode
                  ? "text-gray-300 hover:bg-[#1e1f22]"
                  : "text-gray-600 hover:bg-gray-100"
            }`}
            aria-label="Settings"
            aria-expanded={settingsOpen}
          >
            <Settings size={20} />
          </button>

          {settingsOpen && (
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

                {/* Dark mode */}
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

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: "small", label: "Small", Icon: Grid3X3 },
                    { value: "medium", label: "Medium", Icon: Grid2X2 },
                    { value: "large", label: "Large", Icon: Square },
                  ].map(({ value, label, Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setGridSize(value)}
                      className={`flex flex-col items-center gap-1 rounded-lg border py-2 transition ${
                        gridSize === value
                          ? "border-violet-500 bg-violet-500/10 text-violet-500"
                          : darkMode
                            ? "border-[#34363b] text-gray-400 hover:bg-[#292a2e]"
                            : "border-gray-200 text-gray-500 hover:bg-gray-100"
                      }`}
                    >
                      <Icon size={17} />
                      <span className="text-xs">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Account dropdown */}
        {!isLoading &&
          (isAuthenticated ? (
            <div ref={accountRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setAccountOpen((prev) => !prev);
                  setSettingsOpen(false);
                }}
                className={`flex items-center gap-2 rounded-lg px-2 py-1.5 transition ${
                  accountOpen
                    ? "bg-violet-500/10"
                    : darkMode
                      ? "hover:bg-[#1e1f22]"
                      : "hover:bg-gray-100"
                }`}
                aria-expanded={accountOpen}
                aria-label="Account menu"
              >
                {user?.picture ? (
                  <img
                    src={user.picture}
                    alt=""
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      darkMode
                        ? "bg-[#34363b] text-gray-300"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    <UserRound size={17} />
                  </div>
                )}

                <span className="hidden max-w-28 truncate text-sm font-medium sm:block">
                  {user?.name || "Account"}
                </span>

                <ChevronDown
                  size={15}
                  className={`transition-transform ${
                    accountOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {accountOpen && (
                <div
                  className={`absolute right-0 top-12 z-50 w-64 rounded-xl border p-3 shadow-xl ${surfaceClass}`}
                >
                  <div className="mb-3 flex items-center gap-3 px-2 py-2">
                    {user?.picture ? (
                      <img
                        src={user.picture}
                        alt=""
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    ) : (
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full ${
                          darkMode
                            ? "bg-[#34363b] text-gray-300"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        <UserRound size={20} />
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {user?.name}
                      </p>
                      <p
                        className={`truncate text-xs ${
                          darkMode ? "text-gray-400" : "text-gray-500"
                        }`}
                      >
                        {user?.email}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`border-t pt-2 ${
                      darkMode ? "border-[#34363b]" : "border-gray-200"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        logout({
                          logoutParams: {
                            returnTo: window.location.origin,
                          },
                        })
                      }
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-violet-500 transition hover:bg-violet-500/10"
                    >
                      <LogOut size={17} />
                      Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => loginWithRedirect()}
              className="flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-violet-700"
            >
              <LogIn size={17} />
              <span className="hidden sm:inline">Log In</span>
            </button>
          ))}
      </div>
    </header>
  );
}

export default TopBar;
