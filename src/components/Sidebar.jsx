import { NavLink } from "react-router-dom";
import { Home, Compass, Heart } from "lucide-react";

function Sidebar({ darkMode, onNavigate, collapsed }) {
  const navLinkClass = ({ isActive }) =>
    `flex w-full items-center gap-3 rounded-lg py-2.5 text-sm font-medium transition-colors ${
      collapsed ? "justify-center px-0" : "px-3"
    } ${
      isActive
        ? darkMode
          ? "bg-[#1e1f22] text-violet-400"
          : "bg-violet-50 text-violet-700"
        : darkMode
          ? "text-gray-400 hover:bg-[#2b2d31] hover:text-white"
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
    }`;

  return (
    <aside
      className={`min-h-0 sticky top-0 flex h-screen shrink-0 flex-col border-r py-6 transition-all duration-300 ${
        collapsed ? "w-20 px-3" : "w-64 px-6"
      } ${
        darkMode
          ? "border-[#34363b] bg-black text-white"
          : "border-gray-200 bg-white text-gray-900"
      }`}
    >
      {/* Discover */}
      <div className={collapsed ? "mb-2" : "mb-8"}>
        {!collapsed && (
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Discover
          </p>
        )}

        <nav className="space-y-2">
          <NavLink
            to="/"
            onClick={onNavigate}
            title={collapsed ? "Home" : undefined}
            className={navLinkClass}
          >
            <Home size={18} className="shrink-0" />
            {!collapsed && <span>Home</span>}
          </NavLink>

          <NavLink
            to="/explore"
            onClick={onNavigate}
            title={collapsed ? "Explore" : undefined}
            className={navLinkClass}
          >
            <Compass size={18} className="shrink-0" />
            {!collapsed && <span>Explore</span>}
          </NavLink>
        </nav>
      </div>

      {/* Library */}
      <div>
        {!collapsed && (
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Your Library
          </p>
        )}

        <nav className="space-y-2">
          <NavLink
            to="/favorites"
            onClick={onNavigate}
            title={collapsed ? "Favorites" : undefined}
            className={navLinkClass}
          >
            <Heart size={18} className="shrink-0" />
            {!collapsed && <span>Favorites</span>}
          </NavLink>
        </nav>
      </div>
    </aside>
  );
}

export default Sidebar;
