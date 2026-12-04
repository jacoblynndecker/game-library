import { NavLink } from "react-router-dom";
import {
  Home,
  Compass,
  Library,
  Heart,
  Moon,
  Sun,
  LogIn,
  LogOut,
  UserRound,
} from "lucide-react";

import { useAuth0 } from "@auth0/auth0-react";

import GridSizeSelector from "./GridSizeSelector";
import gameLibraryLogo from "../assets/game-library-logo.png";

function Sidebar({
  darkMode,
  onToggleDarkMode,
  onNavigate,
  gridSize,
  setGridSize,
}) {
  const { isLoading, isAuthenticated, user, loginWithRedirect, logout } =
    useAuth0();

  return (
    <aside
      className={`sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r p-6 transition-colors ${
        darkMode
          ? "border-[#34363b] bg-black text-white"
          : "border-gray-200 bg-white text-gray-900"
      }`}
    >
      {/* Logo and account controls */}
      <div className="mb-8 flex items-center justify-between gap-2">
        <img
          src={gameLibraryLogo}
          alt="Game Library Logo"
          className="h-12 w-12 shrink-0 object-contain"
        />

        <div className="flex min-w-0 flex-col items-end gap-1">
          {isLoading ? (
            <span className="text-xs text-gray-500">Loading...</span>
          ) : isAuthenticated ? (
            <>
              <span
                className={`max-w-full truncate text-xs font-medium ${
                  darkMode ? "text-gray-300" : "text-gray-700"
                }`}
              >
                {user?.name || user?.email || "Account"}
              </span>

              <button
                type="button"
                onClick={() =>
                  logout({
                    logoutParams: {
                      returnTo: window.location.origin,
                    },
                  })
                }
                className={`flex items-center gap-1 text-xs font-medium transition-colors ${
                  darkMode
                    ? "text-gray-400 hover:text-white"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <LogOut size={14} />
                Log Out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => loginWithRedirect()}
                className="flex items-center gap-1 rounded-md bg-violet-600 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-violet-700"
              >
                <LogIn size={14} />
                Log In
              </button>

              <button
                type="button"
                onClick={() =>
                  loginWithRedirect({
                    authorizationParams: {
                      screen_hint: "signup",
                    },
                  })
                }
                className={`text-xs font-medium transition-colors ${
                  darkMode
                    ? "text-gray-400 hover:text-white"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </div>

      {/* Discover navigation */}
      <div className="mb-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Discover
        </p>

        <nav className="space-y-2">
          {/* Home link */}
          <NavLink
            to="/"
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? darkMode
                    ? "bg-[#1e1f22] text-violet-400"
                    : "bg-violet-50 text-violet-700"
                  : darkMode
                    ? "text-gray-400 hover:bg-[#2b2d31] hover:text-white"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`
            }
          >
            <Home size={18} />
            Home
          </NavLink>

          {/* Explore link */}
          <NavLink
            to="/explore"
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? darkMode
                    ? "bg-[#1e1f22] text-violet-400"
                    : "bg-violet-50 text-violet-700"
                  : darkMode
                    ? "text-gray-400 hover:bg-[#2b2d31] hover:text-white"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`
            }
          >
            <Compass size={18} />
            Explore
          </NavLink>
        </nav>
      </div>

      {/* Library navigation */}
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Your Library
        </p>

        <nav className="space-y-2">
          {/* My Games link */}
          <NavLink
            to="/my-games"
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? darkMode
                    ? "bg-[#1e1f22] text-violet-400"
                    : "bg-violet-50 text-violet-700"
                  : darkMode
                    ? "text-gray-400 hover:bg-[#2b2d31] hover:text-white"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`
            }
          >
            <Library size={18} />
            My Games
          </NavLink>

          {/* Favorites link */}
          <NavLink
            to="/favorites"
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? darkMode
                    ? "bg-[#1e1f22] text-violet-400"
                    : "bg-violet-50 text-violet-700"
                  : darkMode
                    ? "text-gray-400 hover:bg-[#2b2d31] hover:text-white"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`
            }
          >
            <Heart size={18} />
            Favorites
          </NavLink>
        </nav>
      </div>

      {/* Appearance settings */}
      <div
        className={`mt-auto border-t pt-6 ${
          darkMode ? "border-[#34363b]" : "border-gray-200"
        }`}
      >
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Appearance
        </p>

        {/* Dark mode toggle */}
        <button
          type="button"
          aria-label={`Switch to ${darkMode ? "light" : "dark"} mode`}
          onClick={onToggleDarkMode}
          className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200 hover:opacity-80 ${
            darkMode
              ? "text-gray-400 hover:bg-[#2b2d31] hover:text-white"
              : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
          }`}
        >
          <span className="flex items-center gap-3">
            {darkMode ? <Moon size={18} /> : <Sun size={18} />}
            Dark Mode
          </span>

          {/* Toggle indicator */}
          <span
            className={`relative h-5 w-9 rounded-full transition-colors duration-200 ${
              darkMode ? "bg-violet-600" : "bg-gray-300"
            }`}
          >
            <span
              className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                darkMode ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </span>
        </button>

        {/* Game grid size selector */}
        <div className="mt-5 px-3">
          <p
            className={`mb-3 text-sm font-medium ${
              darkMode ? "text-gray-400" : "text-gray-600"
            }`}
          >
            Grid Size
          </p>

          <GridSizeSelector
            gridSize={gridSize}
            onGridSizeChange={setGridSize}
            darkMode={darkMode}
          />
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
