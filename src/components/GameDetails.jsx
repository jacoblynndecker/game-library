
import { useEffect, useState } from "react";

import {
  ArrowLeft,
  Star,
  CalendarDays,
  Heart,
  Play,
  Building2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

import PlatformIcon from "./PlatformIcon";
import { platformFamilies } from "../utils/PlatformIcons";

function GameDetails({
  game,
  onBack,
  darkMode,
  isFavorite,
  onToggleFavorite,
}) {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [aboutExpanded, setAboutExpanded] = useState(false);

  const uniquePlatforms = [
    ...new Map(
      (game.platforms ?? []).map((item) => {
        const family = platformFamilies[item.platform.id];

        return [family ?? item.platform.id, { ...item, family }];
      }),
    ).values(),
  ];

  const rating = game.rating != null ? game.rating / 20 : null;

  const screenshots = (game.screenshots ?? [])
    .map((screenshot) =>
      typeof screenshot === "string"
        ? screenshot
        : screenshot?.url,
    )
    .filter(Boolean);

  const videos = (game.videos ?? [])
    .map((video) =>
      typeof video === "string"
        ? video
        : video.video_id ?? video.videoId ?? video.id,
    )
    .filter(Boolean);

  const trailerId = videos[0];

  const mediaItems = [
    ...screenshots.map((url) => ({
      type: "image",
      url,
    })),
    ...videos.map((id) => ({
      type: "video",
      id,
    })),
  ];

  const activeMedia = mediaItems[activeMediaIndex];

  const previousMedia =
    mediaItems.length > 1
      ? mediaItems[
          activeMediaIndex === 0
            ? mediaItems.length - 1
            : activeMediaIndex - 1
        ]
      : null;

  const nextMedia =
    mediaItems.length > 1
      ? mediaItems[
          activeMediaIndex === mediaItems.length - 1
            ? 0
            : activeMediaIndex + 1
        ]
      : null;

  const aboutText = [game.storyline, game.description]
    .filter(Boolean)
    .join("\n\n");

  const canExpandAbout = aboutText.length > 350;

  useEffect(() => {
    setActiveMediaIndex(0);
    setAboutExpanded(false);
  }, [game.id]);

  const goToPreviousMedia = () => {
    setActiveMediaIndex((current) =>
      current === 0 ? mediaItems.length - 1 : current - 1,
    );
  };

  const goToNextMedia = () => {
    setActiveMediaIndex((current) =>
      current === mediaItems.length - 1 ? 0 : current + 1,
    );
  };

  const goToFirstMedia = () => setActiveMediaIndex(0);

  const goToLastMedia = () =>
    setActiveMediaIndex(mediaItems.length - 1);

  const theme = darkMode
    ? {
        page: "bg-black text-white",
        sectionBorder: "border-white/10",
        heading: "text-white",
        body: "text-gray-300",
        muted: "text-gray-400",
        subtle: "text-gray-500",
        border: "border-[#34363b]",
        accent: "text-violet-400",
        label: "text-violet-400",
        chip: "border-[#34363b] bg-[#1e1f22]/80 text-gray-300 hover:border-violet-500 hover:text-violet-400",
        modeChip:
          "border-violet-500/30 bg-violet-500/10 text-violet-300",
      }
    : {
        page: "bg-gray-100 text-gray-900",
        sectionBorder: "border-white/30",
        heading: "text-white",
        body: "text-gray-200",
        muted: "text-gray-300",
        subtle: "text-gray-300",
        border: "border-gray-300",
        accent: "text-violet-300",
        label: "text-violet-300",
        chip: "border-white/20 bg-white/10 text-gray-100 hover:border-violet-300 hover:text-violet-200",
        modeChip: "border-violet-300/30 bg-violet-500/10 text-violet-200",
      };

  const formattedReleaseDate = game.released
    ? new Date(game.released).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const renderThumbnail = (item) => {
    if (!item) return null;

    return (
      <>
        {item.type === "image" ? (
          <img
            src={item.url}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <img
            src={`https://img.youtube.com/vi/${item.id}/mqdefault.jpg`}
            alt=""
            className="h-full w-full object-cover"
          />
        )}

        {item.type === "video" && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white">
            <Play size={22} fill="currentColor" />
          </span>
        )}
      </>
    );
  };

  return (
    <div
      className={`relative min-h-screen overflow-hidden ${theme.page}`}
    >
      {/* Full-page artwork background */}
      <div
        className="absolute inset-0 -z-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${game.heroImage || game.image})`,
        }}
      />

      {/* Atmospheric overlays */}
      <div
        className={`absolute inset-0 -z-0 ${
          darkMode ? "bg-black/75" : "bg-black/60"
        }`}
      />

      <div className="absolute inset-0 -z-0 bg-gradient-to-b from-black/20 via-black/45 to-black/85" />

      <div className="relative z-10">
        {/* Hero */}
        <section className="relative flex min-h-[680px] items-end lg:min-h-[780px]">
          {/* Back button */}
          <button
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
              <p className="mb-7 text-xs font-bold uppercase tracking-[0.25em] text-violet-400 sm:text-sm">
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
                            className="relative shrink-0"
                            style={{
                              width: starSize,
                              height: starSize,
                            }}
                          >
                            <Star
                              size={starSize}
                              className="text-gray-500"
                            />

                            <span
                              className="absolute inset-0 overflow-hidden"
                              style={{
                                width: `${fillPercentage}%`,
                              }}
                            >
                              <Star
                                size={starSize}
                                className="fill-violet-400 text-violet-400"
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
                  onClick={onToggleFavorite}
                  aria-label={
                    isFavorite
                      ? "Remove from favorites"
                      : "Add to favorites"
                  }
                  aria-pressed={isFavorite}
                  title={
                    isFavorite
                      ? "Remove from favorites"
                      : "Add to favorites"
                  }
                  className={`group flex size-14 items-center justify-center rounded-full border backdrop-blur-md transition duration-300 hover:scale-110 active:scale-90 ${
                    isFavorite
                      ? "border-violet-400/50 bg-violet-500/20 text-violet-400 shadow-lg shadow-violet-500/20"
                      : "border-white/30 bg-white/10 text-white hover:border-violet-400 hover:bg-violet-500/20 hover:text-violet-400"
                  }`}
                >
                  <Heart
                    size={29}
                    className={`transition-transform duration-300 group-hover:scale-110 ${
                      isFavorite ? "fill-current scale-110" : ""
                    }`}
                  />
                </button>

                {trailerId && (
                  <button
                    onClick={() => {
                      setActiveMediaIndex(screenshots.length);
                      document
                        .getElementById("game-artwork")
                        ?.scrollIntoView({
                          behavior: "smooth",
                          block: "center",
                        });
                    }}
                    className="flex items-center gap-3 rounded-full border border-white/30 bg-white/10 px-7 py-4 text-base font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                  >
                    <Play size={21} />
                    Watch Trailer
                  </button>
                )}
              </div>

              {/* Platforms */}
              {uniquePlatforms.length > 0 && (
                <div className="mt-12">
                  <p className="mb-6 text-[11px] font-bold uppercase tracking-[0.2em] text-gray-400">
                    Available on
                  </p>

                  <div className="flex flex-wrap items-center gap-8">
                    {uniquePlatforms.map((item) => (
                      <div
                        key={item.family ?? item.platform.id}
                        className="scale-150"
                      >
                        <PlatformIcon
                          platform={item.platform}
                          family={item.family}
                          darkMode={true}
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

        {/* Developer, publisher, and release date */}
        {(game.developers?.length > 0 ||
          game.publishers?.length > 0 ||
          formattedReleaseDate) && (
          <section
            className={`border-t backdrop-blur-sm ${theme.sectionBorder}`}
          >
            <div className="grid grid-cols-1 gap-8 px-6 py-8 sm:grid-cols-2 lg:grid-cols-3 md:px-12 lg:px-20">
              {game.developers?.length > 0 && (
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <Building2 size={18} className={theme.accent} />
                    <p className={`text-xs font-bold uppercase tracking-widest ${theme.subtle}`}>
                      Developer
                    </p>
                  </div>

                  <p className={`font-semibold ${theme.body}`}>
                    {game.developers.join(", ")}
                  </p>
                </div>
              )}

              {game.publishers?.length > 0 && (
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <Building2 size={18} className={theme.accent} />
                    <p className={`text-xs font-bold uppercase tracking-widest ${theme.subtle}`}>
                      Publisher
                    </p>
                  </div>

                  <p className={`font-semibold ${theme.body}`}>
                    {game.publishers.join(", ")}
                  </p>
                </div>
              )}

              {formattedReleaseDate && (
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <CalendarDays size={18} className={theme.accent} />
                    <p className={`text-xs font-bold uppercase tracking-widest ${theme.subtle}`}>
                      Release date
                    </p>
                  </div>

                  <p className={`font-semibold ${theme.body}`}>
                    {formattedReleaseDate}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* About */}
        <section
          className={`border-b px-6 py-16 backdrop-blur-none md:px-12 lg:px-20 lg:py-20 ${theme.sectionBorder}`}
        >
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
            <div>
              <p
                className={`mb-4 text-xs font-bold uppercase tracking-[0.25em] ${theme.label}`}
              >
                About
              </p>

              <h2
                className={`mb-7 text-3xl font-black sm:text-4xl ${theme.heading}`}
              >
                {game.title}
              </h2>

              {aboutText ? (
                <div className="max-w-3xl">
                  <p
                    className={`whitespace-pre-line text-base leading-8 ${
                      theme.body
                    } ${
                      !aboutExpanded && canExpandAbout
                        ? "line-clamp-5"
                        : ""
                    }`}
                  >
                    {aboutText}
                  </p>

                  {canExpandAbout && (
                    <button
                      onClick={() =>
                        setAboutExpanded((prev) => !prev)
                      }
                      aria-expanded={aboutExpanded}
                      className={`mt-5 flex w-full items-center gap-2 border-t pt-4 text-sm font-semibold transition-colors ${
                        darkMode
                          ? "border-white/10 text-gray-300 hover:text-violet-400"
                          : "border-white/20 text-gray-200 hover:text-violet-300"
                      }`}
                    >
                      <span>
                        {aboutExpanded ? "Read less" : "Read more"}
                      </span>

                      <ChevronDown
                        size={18}
                        className={`transition-transform duration-300 ${
                          aboutExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  )}
                </div>
              ) : (
                <p className={`text-sm ${theme.muted}`}>
                  No additional information is available for this game.
                </p>
              )}
            </div>

            {/* Game characteristics */}
            <div className="space-y-9">
              {game.gameModes?.length > 0 && (
                <div>
                  <h3 className={`mb-4 text-xs font-bold uppercase tracking-widest ${theme.subtle}`}>
                    Game modes
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {game.gameModes.map((mode) => (
                      <span
                        key={mode}
                        className={`rounded-full border px-4 py-2 text-sm font-medium ${theme.modeChip}`}
                      >
                        {mode}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {game.themes?.length > 0 && (
                <div>
                  <h3 className={`mb-4 text-xs font-bold uppercase tracking-widest ${theme.subtle}`}>
                    Themes
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {game.themes.map((themeName) => (
                      <span
                        key={themeName}
                        className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${theme.chip}`}
                      >
                        {themeName}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {game.perspectives?.length > 0 && (
                <div>
                  <h3 className={`mb-4 text-xs font-bold uppercase tracking-widest ${theme.subtle}`}>
                    Perspectives
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {game.perspectives.map((perspective) => (
                      <span
                        key={perspective}
                        className={`rounded-full border px-4 py-2 text-sm font-medium ${theme.chip}`}
                      >
                        {perspective}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Gallery */}
        {mediaItems.length > 0 && (
          <section
            id="game-artwork"
            className="px-6 py-16 md:px-12 lg:px-20 lg:py-24"
          >
            <div className="mb-10">
              <p className={`mb-3 text-xs font-bold uppercase tracking-[0.25em] ${theme.label}`}>
                Gallery
              </p>

              <h2 className="text-3xl font-black text-white sm:text-4xl">
                Screenshots & Videos
              </h2>
            </div>

            {/* Side previews and central artwork */}
            <div className="mx-auto grid max-w-[1500px] grid-cols-1 items-center gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,4fr)_minmax(0,1fr)] lg:gap-6">
              {/* Previous item preview */}
              {mediaItems.length > 1 && (
                <button
                  onClick={goToPreviousMedia}
                  aria-label="View previous gallery item"
                  className="group relative hidden aspect-video w-full overflow-hidden rounded-xl border border-white/15 bg-black/50 opacity-65 transition duration-300 hover:scale-105 hover:opacity-100 lg:block"
                >
                  {renderThumbnail(previousMedia)}

                  <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/5">
                    <span className="flex size-11 items-center justify-center rounded-full border border-white/30 bg-black/60 text-white backdrop-blur-md">
                      <ChevronLeft size={25} />
                    </span>
                  </span>
                </button>
              )}

              {/* Main gallery viewer */}
              <div
                className={`relative col-span-1 mx-auto aspect-video w-full overflow-hidden rounded-2xl border bg-black shadow-2xl ${theme.border}`}
              >
                {activeMedia?.type === "image" && (
                  <img
                    src={activeMedia.url}
                    alt={`${game.title} gallery image`}
                    className="h-full w-full object-contain"
                  />
                )}

                {activeMedia?.type === "video" && (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${activeMedia.id}`}
                    title={`${game.title} video`}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                )}

                {/* Jump to beginning and end */}
                {mediaItems.length > 1 && (
                  <>
                    <button
                      onClick={goToFirstMedia}
                      aria-label="Go to first gallery item"
                      title="Go to first item"
                      disabled={activeMediaIndex === 0}
                      className="absolute left-4 top-4 flex size-10 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-md transition hover:scale-110 hover:bg-black/85 disabled:pointer-events-none disabled:opacity-30"
                    >
                      <ChevronsLeft size={23} />
                    </button>

                    <button
                      onClick={goToLastMedia}
                      aria-label="Go to last gallery item"
                      title="Go to last item"
                      disabled={activeMediaIndex === mediaItems.length - 1}
                      className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-md transition hover:scale-110 hover:bg-black/85 disabled:pointer-events-none disabled:opacity-30"
                    >
                      <ChevronsRight size={23} />
                    </button>
                  </>
                )}

                {/* Gallery position */}
                <div className="absolute bottom-4 right-4 rounded-full bg-black/65 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                  {activeMediaIndex + 1} / {mediaItems.length}
                </div>
              </div>

              {/* Next item preview */}
              {mediaItems.length > 1 && (
                <button
                  onClick={goToNextMedia}
                  aria-label="View next gallery item"
                  className="group relative hidden aspect-video w-full overflow-hidden rounded-xl border border-white/15 bg-black/50 opacity-65 transition duration-300 hover:scale-105 hover:opacity-100 lg:block"
                >
                  {renderThumbnail(nextMedia)}

                  <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/5">
                    <span className="flex size-11 items-center justify-center rounded-full border border-white/30 bg-black/60 text-white backdrop-blur-md">
                      <ChevronRight size={25} />
                    </span>
                  </span>
                </button>
              )}
            </div>

            {/* Mobile thumbnail navigation */}
            {mediaItems.length > 1 && (
              <div className="mt-5 flex gap-3 overflow-x-auto pb-3 lg:hidden">
                {mediaItems.map((item, index) => (
                  <button
                    key={
                      item.type === "image"
                        ? item.url
                        : `video-${item.id}`
                    }
                    onClick={() => setActiveMediaIndex(index)}
                    aria-label={
                      item.type === "video"
                        ? "View video"
                        : `View screenshot ${index + 1}`
                    }
                    aria-pressed={activeMediaIndex === index}
                    className={`relative h-20 w-32 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                      activeMediaIndex === index
                        ? "border-violet-500 opacity-100"
                        : "border-transparent opacity-60"
                    }`}
                  >
                    {renderThumbnail(item)}
                  </button>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default GameDetails;
