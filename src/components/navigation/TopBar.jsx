import { useEffect, useRef, useState } from "react";

import { Menu, LogIn, LogOut, UserRound, ChevronDown } from "lucide-react";

import { useAuth0 } from "@auth0/auth0-react";
import { useLocation } from "react-router-dom";

import SearchBar from "./SearchBar";
import Filters from "./Filters";
import SettingsDropdown from "../settings/SettingsDropdown";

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

  // Close menus when clicking outside or pressing Escape.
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
          <Filters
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
        <SettingsDropdown
          darkMode={darkMode}
          onToggleDarkMode={onToggleDarkMode}
          gridSize={gridSize}
          setGridSize={setGridSize}
          isOpen={settingsOpen}
          onToggle={() => {
            setSettingsOpen((prev) => !prev);
            setAccountOpen(false);
          }}
          containerRef={settingsRef}
        />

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
