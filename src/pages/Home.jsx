import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import GameCard from "../components/games/GameCard";

const CARD_WIDTH_CLASSES = {
  small: "w-[220px]",
  medium: "w-[290px]",
  large: "w-[360px]",
};

function Home({
  games = [],
  loading,
  error,
  favorites = [],
  toggleFavorite,
  setSelectedGame,
  gridSize = "medium",
  displayName,
}) {
  const cardWidth = CARD_WIDTH_CLASSES[gridSize] || CARD_WIDTH_CLASSES.medium;

  return (
    <section>
      {/* Welcome message and link to the game catalog */}
      <div className="rounded-2xl bg-surface p-8 text-primary">
        <h1 className="text-3xl font-bold">
          {displayName
            ? `Welcome back, ${displayName}`
            : "Welcome to Game Library"}
        </h1>

        <p className="mt-3 max-w-2xl text-secondary">
          Discover games, explore new favorites, and keep track of the games you
          love.
        </p>

        <Link
          to="/explore"
          className="mt-6 inline-block rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:brightness-110 hover:shadow-md"
        >
          Explore Games
        </Link>
      </div>

      {/* Popular games row */}
      <div className="mt-10">
        <div className="mb-2 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-primary">Popular Games</h2>

            <p className="mt-1 text-sm text-muted">
              Based on IGDB rating counts
            </p>
          </div>

          <Link
            to="/explore"
            className="mb-1 inline-flex items-center gap-2 text-sm font-semibold text-brand transition-colors hover:brightness-110"
          >
            View All Games
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading && <p className="mt-4 text-muted">Loading games...</p>}

        {error && <p className="mt-4 text-danger">{error}</p>}

        {!loading && !error && (
          <div
            className={`popular-games-scroll mt-5 flex gap-5 overflow-x-auto pb-4 ${
              document.documentElement.classList.contains("dark")
                ? "popular-games-scroll-dark"
                : "popular-games-scroll-light"
            }`}
          >
            {games.slice(0, 8).map((game) => (
              <div key={game.id} className={`${cardWidth} shrink-0`}>
                <GameCard
                  game={game}
                  onSelect={setSelectedGame}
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
