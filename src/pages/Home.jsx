import GameCard from "../components/GameCard";

import { Link } from "react-router-dom";

import { ArrowRight } from "lucide-react";

function Home({
  games,
  loading,
  error,
  favorites,
  toggleFavorite,
  darkMode,
  setSelectedGame,
  gridSize,
  displayName,
}) {

  const cardWidthClasses = {
    small: "w-[220px]",
    medium: "w-[290px]",
    large: "w-[360px]",
  };

  const cardWidth = cardWidthClasses[gridSize] || cardWidthClasses.medium;

  return (
    <section>
      {/* Welcome message and link to the game catalog */}
      <div
        className={`rounded-2xl p-8 ${
          darkMode ? "bg-[#1e1f22] text-white" : "bg-white text-gray-900"
        }`}
      >
        <h1 className="text-3xl font-bold">
          {displayName
            ? `Welcome back, ${displayName}`
            : "Welcome to Game Library"}
        </h1>

        <p
          className={`mt-3 max-w-2xl ${
            darkMode ? "text-gray-300" : "text-gray-600"
          }`}
        >
          Discover games, explore new favorites, and keep track of the games you
          love.
        </p>

        <Link
          to="/explore"
          className="mt-6 inline-block rounded-lg bg-violet-600 px-5 py-3
                       text-sm font-semibold text-white transition 
                       hover:-translate-y-0.5 hover:bg-violet-700 hover:shadow-md"
        >
          Explore Games
        </Link>
      </div>

      {/* Popular games row */}
      <div className="mt-10">
        <div className="mb-2 flex items-end justify-between">
          <div>
            <h2
              className={`text-2xl font-bold ${
                darkMode ? "text-white" : "text-gray-900"
              }`}
            >
              Popular Games
            </h2>
            <p
              className={`mt-1 text-sm ${
                darkMode ? "text-gray-400" : "text-gray-500"
              }`}
            >
              Based on IGDB rating counts
            </p>
          </div>

          <Link
            to="/explore"
            className="mb-1 inline-flex items-center gap-2 text-sm font-semibold text-violet-500 transition-colors hover:text-violet-400"
          >
            View All Games
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading && (
          <p className={`mt-4 ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
            Loading Games...
          </p>
        )}

        {error && <p className="mt-4 text-red-500">{error}</p>}

        {!loading && !error && (
          <div
            className={`popular-games-scroll mt-5 flex gap-5 overflow-x-auto pb-4 ${
              darkMode
                ? "popular-games-scroll-dark"
                : "popular-games-scroll-light"
            }`}
          >
            {games.slice(0, 8).map((game) => (
              <div key={game.id} className={`${cardWidth} shrink-0`}>
                <GameCard
                  title={game.title}
                  genre={game.genre}
                  game={game}
                  onSelect={setSelectedGame}
                  darkMode={darkMode}
                  isFavorite={favorites.includes(game.id)}
                  onToggleFavorite={() => toggleFavorite(game.id)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Home;
