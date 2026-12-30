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
    <div className="relative min-h-screen overflow-hidden bg-background text-primary">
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

        <GameInfo game={game} formattedReleaseDate={formattedReleaseDate} />

        <GameAbout
          game={game}
          aboutText={aboutText}
          aboutExpanded={aboutExpanded}
          setAboutExpanded={setAboutExpanded}
          canExpandAbout={canExpandAbout}
        />

        <GameGallery
          mediaItems={mediaItems}
          activeMediaIndex={activeMediaIndex}
          setActiveMediaIndex={setActiveMediaIndex}
          gameTitle={game.title}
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
