import { useState } from "react";

// Existing components used to display and filter games
import GameFilters from "../components/GameFilters";
import GameGrid from "../components/GameGrid";

import getCountMessage from "../utils/getCountMessage";

function Explore({
  games,
  loading,
  error,
  favorites,
  toggleFavorite,
  darkMode,
  setSelectedGame,
  gridSize,
}) {
  // Search and genre filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");

  // Genre dropdown menu state
  const [isGenreMenuOpen, setIsGenreMenuOpen] = useState(false);

  // Create a list of unique genres from the game data
  const genres = ["All", ...new Set(games.map((game) => game.genre))];

  // Filter games based on search term and selected genre
  const filteredGames = games.filter((game) => {
    const matchesSearch = game.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesGenre =
      selectedGenre === "All" || game.genre === selectedGenre;

    return matchesSearch && matchesGenre;
  });

  // Create the result count message
  const gameCountMessage = getCountMessage(
    filteredGames.length,
    "result",
    "results",
    "No results",
  );

  // Determine whether the reset button should be disabled
  const isResetDisabled = searchTerm === "" && selectedGenre === "All";

  // Reset all search and genre filters
  function resetFilters() {
    setSearchTerm("");
    setSelectedGenre("All");
  }

  return (
    <>
      {/* Search and genre filtering controls */}
      <GameFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        darkMode={darkMode}
        genres={genres}
        selectedGenre={selectedGenre}
        setSelectedGenre={setSelectedGenre}
        isGenreMenuOpen={isGenreMenuOpen}
        setIsGenreMenuOpen={setIsGenreMenuOpen}
        isResetDisabled={isResetDisabled}
        resetFilters={resetFilters}
      />

      {!loading && !error && (
        <p
          className={`mt-4 text-sm ${
            darkMode ? "text-gray-400" : "text-gray-500"
          }`}
        >
          {gameCountMessage}
        </p>
      )}

      {/* Display filtered games */}
      <GameGrid
        darkMode={darkMode}
        loading={loading}
        error={error}
        filteredGames={filteredGames}
        favorites={favorites}
        toggleFavorite={toggleFavorite}
        setSelectedGame={setSelectedGame}
        gridSize={gridSize}
      />
    </>
  );
}

export default Explore;
