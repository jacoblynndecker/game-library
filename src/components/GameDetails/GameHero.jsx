import { ArrowLeft, Star, Heart, Play } from "lucide-react";
import PlatformIcon from "../games/PlatformIcon";

const PLATFORM_LABELS = {
  playstation: "PlayStation",
  xbox: "Xbox",
  pc: "PC",
  mobile: "Mobile",
  nintendo: "Nintendo",
};

function GameHero({
  game,
  onBack,
  isFavorite,
  onToggleFavorite,
  uniquePlatforms,
  onWatchTrailer,
  hasTrailer,
}) {
  // Convert IGDB's 0-100 rating to a 0-5 scale.
  const rating = game.rating != null ? game.rating / 20 : null;

  // Filter out platforms without a supported icon family.
  const supportedPlatforms = uniquePlatforms.filter(
    (item) => item.family
  );

  return (
    <section className="relative flex min-h-[680px] items-end lg:min-h-[780px]">
      {/* Back button */}
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to games"
        title="Back to games"
        className="absolute left-6 top-6 z-20 flex size-11 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur-md transition hover:scale-110 hover:bg-white/15 md:left-10 md:top-8"
      >
        <ArrowLeft size={21} />
      </button>

      <div className="w-full px-6 pb-16 pt-28 md:px-12 lg:px-16 lg:pb-24 xl:px-20">
        <div className="max-w-7xl">
          {/* Genres */}
          <p className="mb-7 text-xs font-bold uppercase tracking-[0.25em] text-brand sm:text-sm">
            {game.genres?.length
              ? game.genres.join(" / ")
              : game.genre || "Video Game"}
          </p>

          {/* Title */}
          <h1 className="max-w-6xl text-5xl font-black leading-[0.95] tracking-normal text-white drop-shadow-2xl sm:text-6xl md:text-7xl lg:text-8xl">
            {game.title}
          </h1>

          {/* Community rating */}
          {rating !== null && (
            <div className="mt-12">
              <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
                Community rating
              </p>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const starSizes = [30, 38, 48, 38, 30];
                    const starSize = starSizes[star - 1];

                    const fillPercentage = Math.max(
                      0,
                      Math.min(100, (rating - star + 1) * 100),
                    );

                    return (
                      <span
                        key={star}
                        className="relative inline-block shrink-0"
                        style={{
                          width: starSize,
                          height: starSize,
                        }}
                      >
                        {/* Empty star */}
                        <Star
                          size={starSize}
                          className="absolute inset-0 text-gray-500"
                        />

                        {/* Partially filled star */}
                        <span
                          className="absolute inset-0 overflow-hidden"
                          style={{
                            clipPath: `inset(0 ${100 - fillPercentage}% 0 0)`,
                          }}
                        >
                          <Star
                            size={starSize}
                            className="fill-[var(--color-primary)] text-[var(--color-primary)]"
                          />
                        </span>
                      </span>
                    );
                  })}
                </div>

                <div>
                  <span className="text-3xl font-bold text-white">
                    {rating.toFixed(1)}
                  </span>

                  {game.ratingCount > 0 && (
                    <p className="text-xs text-gray-400">
                      {game.ratingCount.toLocaleString()} ratings
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Main actions */}
          <div className="mt-12 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-label={
                isFavorite ? "Remove from favorites" : "Add to favorites"
              }
              aria-pressed={isFavorite}
              title={isFavorite ? "Remove from favorites" : "Add to favorites"}
              className={`group flex size-14 items-center justify-center rounded-full border backdrop-blur-md transition duration-300 hover:scale-110 active:scale-90 ${
                isFavorite
                  ? "border-[color-mix(in_srgb,var(--color-primary)_50%,transparent)] bg-brand-subtle text-brand shadow-lg shadow-[color-mix(in_srgb,var(--color-primary)_20%,transparent)]"
                  : "border-white/30 bg-white/10 text-white hover:border-[var(--color-primary)] hover:bg-brand-subtle hover:text-brand"
              }`}
            >
              <Heart
                size={29}
                className={`transition-transform duration-300 group-hover:scale-110 ${
                  isFavorite ? "fill-current scale-110" : ""
                }`}
              />
            </button>

            {hasTrailer && (
              <button
                type="button"
                onClick={onWatchTrailer}
                className="flex items-center gap-3 rounded-full border border-white/30 bg-white/10 px-7 py-4 text-base font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <Play size={21} />
                Watch Trailer
              </button>
            )}
          </div>

          {/* Platforms */}
          {supportedPlatforms.length > 0 && (
            <div className="mt-12">
              <p className="mb-6 text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
                Available on
              </p>

              <div className="flex flex-wrap items-center gap-8">
                {supportedPlatforms.map((item) => (
                  <div
                    key={item.family ?? item.platform.id}
                    className="scale-150"
                  >
                    <PlatformIcon
                      platform={{
                        ...item.platform,
                        name:
                          PLATFORM_LABELS[item.family] ?? item.platform.name,
                      }}
                      family={item.family}
                      iconClassName="text-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default GameHero;
