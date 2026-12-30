import { NavLink } from "react-router-dom";
import { Home, Compass, Heart } from "lucide-react";

function Sidebar({ onNavigate, collapsed }) {
  const navLinkClass = ({ isActive }) =>
    `flex w-full items-center gap-3 rounded-lg py-2.5 text-sm font-medium transition-colors ${
      collapsed ? "justify-center px-0" : "px-3"
    } ${
      isActive
        ? "bg-brand-subtle text-brand"
        : "text-secondary hover-bg-surface hover:text-primary"
    }`;

  return (
    <aside
      className={`sticky top-0 flex h-screen min-h-0 shrink-0 flex-col border-r border-default bg-background py-6 text-primary transition-all duration-300 ${
        collapsed ? "w-20 px-3" : "w-64 px-6"
      }`}
    >
      {/* Discover */}
      <div className={collapsed ? "mb-2" : "mb-8"}>
        {!collapsed && (
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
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
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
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
