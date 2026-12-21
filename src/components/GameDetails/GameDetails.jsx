import { useState } from "react";

import { platformFamilies } from "../../utils/PlatformIcons";

import GameHero from "./GameHero";
import GameInfo from "./GameInfo";
import GameAbout from "./GameAbout";
import GameGallery from "./GameGallery";

// Coordinates the sections that make up the game details page.
function GameDetailsContent({
  game,
  onBack,
  darkMode,
  isFavorite,
  onToggleFavorite,
}) {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [aboutExpanded, setAboutExpanded] = useState(false);

  // Remove duplicate platform families while preserving their original order.
  const uniquePlatforms = [
    ...new Map(
      (game.platforms ?? []).map((item) => {
        const family = platformFamilies[item.platform.id];

        return [family ?? item.platform.id, { ...item, family }];
      }),
    ).values(),
  ];

  // Normalize screenshots into URLs.
  const screenshots = (game.screenshots ?? [])
    .map((screenshot) =>
      typeof screenshot === "string" ? screenshot : screenshot?.url,
    )
    .filter(Boolean);

  // Normalize video entries into YouTube IDs.
  const videos = (game.videos ?? [])
    .map((video) =>
      typeof video === "string"
        ? video
        : (video.video_id ?? video.videoId ?? video.id),
    )
    .filter(Boolean);

  const trailerId = videos[0];

  // Combine screenshots and videos into one ordered gallery.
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

  // Combine the available game descriptions.
  const aboutText = [game.storyline, game.description]
    .filter(Boolean)
    .join("\n\n");

  const canExpandAbout = aboutText.length > 350;

  // Theme classes shared with the child components.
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
        modeChip: "border-violet-500/30 bg-violet-500/10 text-violet-300",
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

  // Format the release date for display.
  const formattedReleaseDate = game.released
    ? new Date(game.released).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  // Select the first video in the gallery when the trailer button is clicked.
  function handleWatchTrailer() {
    if (!trailerId) return;

    setActiveMediaIndex(screenshots.length);

    document.getElementById("game-artwork")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }

  return (
    <div className={`relative min-h-screen overflow-hidden ${theme.page}`}>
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
        <GameHero
          game={game}
          onBack={onBack}
          isFavorite={isFavorite}
          onToggleFavorite={onToggleFavorite}
          uniquePlatforms={uniquePlatforms}
          onWatchTrailer={handleWatchTrailer}
          hasTrailer={Boolean(trailerId)}
        />

        <GameInfo
          game={game}
          formattedReleaseDate={formattedReleaseDate}
          theme={theme}
        />

        <GameAbout
          game={game}
          aboutText={aboutText}
          aboutExpanded={aboutExpanded}
          setAboutExpanded={setAboutExpanded}
          canExpandAbout={canExpandAbout}
          darkMode={darkMode}
          theme={theme}
        />

        <GameGallery
          mediaItems={mediaItems}
          activeMediaIndex={activeMediaIndex}
          setActiveMediaIndex={setActiveMediaIndex}
          gameTitle={game.title}
          borderClass={theme.border}
          labelClass={theme.label}
        />
      </div>
    </div>
  );
}

// Remount when another game is selected to reset local component state.
function GameDetails(props) {
  return <GameDetailsContent key={props.game.id} {...props} />;
}

export default GameDetails;
