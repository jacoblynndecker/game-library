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
  searchTerm,
  selectedGenre,
}) {
  // Filter games based on the global search term and selected genre
  const filteredGames = games.filter((game) => {
    const matchesSearch = game.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesGenre =
      selectedGenre === "All" || game.genre === selectedGenre;

    return matchesSearch && matchesGenre;
  });

  const gameCountMessage = getCountMessage(
    filteredGames.length,
    "result",
    "results",
    "No results",
  );

  return (
    <>
      {!loading && !error && (
        <p
          className={`mt-4 text-sm ${
            darkMode ? "text-gray-400" : "text-gray-500"
          }`}
        >
          {gameCountMessage}
        </p>
      )}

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
