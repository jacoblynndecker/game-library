import GameGrid from "../components/games/GameGrid";
import getCountMessage from "../utils/getCountMessage";

function filterGames(games, searchTerm, selectedGenre) {
  const normalizedSearch = searchTerm.trim().toLowerCase();

  return games.filter((game) => {
    const matchesSearch = (game.title ?? "")
      .toLowerCase()
      .includes(normalizedSearch);

    const matchesGenre =
      selectedGenre === "All" || game.genre === selectedGenre;

    return matchesSearch && matchesGenre;
  });
}

function Explore({
  games = [],
  loading,
  error,
  favorites = [],
  toggleFavorite,
  setSelectedGame,
  gridSize,
  searchTerm = "",
  selectedGenre = "All",
  currentPage,
  setCurrentPage,
}) {
  const filteredGames = filterGames(games, searchTerm, selectedGenre);

  const gameCountMessage = getCountMessage(
    filteredGames.length,
    "result",
    "results",
    "No results",
  );

  return (
    <>
      {!loading && !error && (
        <p className="mt-4 text-sm text-muted">{gameCountMessage}</p>
      )}

      <GameGrid
        loading={loading}
        error={error}
        filteredGames={filteredGames}
        favorites={favorites}
        toggleFavorite={toggleFavorite}
        setSelectedGame={setSelectedGame}
        gridSize={gridSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />
    </>
  );
}

export default Explore;
