import { Heart, Gamepad2 } from "lucide-react";

import { platformFamilies, platformIcons } from "../../utils/PlatformIcons";
import PlatformIcon from "./PlatformIcon";

function GameCard({ game, onSelect, darkMode, isFavorite, onToggleFavorite }) {
  // Get unique platform families supported by the icon collection.
  const platformIconFamilies = [
    ...new Set(
      (game.platforms ?? [])
        .map(({ platform }) => platformFamilies[platform.id])
        .filter(
          (family) =>
            family && (platformIcons[family] || family === "nintendo"),
        ),
    ),
  ];

  function handleCardKeyDown(event) {
    if (event.target !== event.currentTarget) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(game);
    }
  }

  function handleFavoriteClick(event) {
    event.stopPropagation();
    onToggleFavorite();
  }

  return (
    <div
      className={`group cursor-pointer overflow-hidden rounded-xl border shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${
        darkMode ? "border-[#34363b] bg-[#1e1f22]" : "border-gray-200 bg-white"
      }`}
      onClick={() => onSelect(game)}
      role="button"
      tabIndex={0}
      onKeyDown={handleCardKeyDown}
    >
      {/* Game image and favorite button */}
      <div className="relative h-48 overflow-hidden">
        <div className="absolute inset-0 transition-transform duration-300 group-hover:scale-105">
          {game.image ? (
            <img
              src={game.image}
              alt={game.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Gamepad2 size={100} className="text-gray-400" />
            </div>
          )}

          {/* Fade image into the information section */}
          <div
            className={`pointer-events-none absolute inset-x-0 -bottom-1 h-16 bg-gradient-to-t ${
              darkMode ? "from-[#1e1f22]" : "from-white"
            } to-transparent`}
          />
        </div>

        {/* Favorite toggle */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          className={`absolute right-3 top-3 rounded-full p-2 shadow-md transition hover:scale-110 active:scale-95 ${
            darkMode
              ? "bg-[#1e1f22]/90 text-gray-200 hover:bg-[#2b2d31]"
              : "bg-white/90 text-gray-700 hover:bg-white"
          }`}
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <Heart
            size={20}
            fill={isFavorite ? "currentColor" : "none"}
            className={
              isFavorite
                ? darkMode
                  ? "text-violet-400"
                  : "text-violet-600"
                : "text-gray-600"
            }
          />
        </button>
      </div>

      {/* Game information */}
      <div className="p-4">
        <h2
          className={`min-h-14 line-clamp-2 text-xl font-semibold ${
            darkMode ? "text-white" : "text-gray-900"
          }`}
        >
          {game.title}
        </h2>

        <p
          className={`mt-1 text-sm ${
            darkMode ? "text-violet-400" : "text-violet-700"
          }`}
        >
          {game.genre}
        </p>

        {/* Platform icons */}
        <div className="mt-2 flex items-center gap-2">
          {platformIconFamilies.map((family) => (
            <PlatformIcon
              key={family}
              platform={{ name: family }}
              family={family}
              darkMode={darkMode}
              iconClassName={darkMode ? "text-gray-200" : "text-neutral-700"}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default GameCard;
