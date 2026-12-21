import { useEffect, useState } from "react";

// Import centralized game API functions.
import { getGames, getGameDetails } from "../services/api";

function useGames({ selectedGame }) {
    // Stores the complete game library.
    const [games, setGames] = useState([]);

    // Tracks whether the initial game library request is loading.
    const [loading, setLoading] = useState(true);

    // Stores an error if the game library cannot be loaded.
    const [error, setError] = useState("");

    // Stores details, loading status, and errors for a specific game.
    const [detailsState, setDetailsState] = useState({
        gameId: null,
        data: null,
        loading: false,
        error: "",
    });

    // Fetch the game library when the hook first runs.
    useEffect(() => {
        async function fetchGames() {
            try {
                // Fetch the game library through the API service.
                const data = await getGames();

                // Store the games returned by the backend.
                setGames(data);
            } catch (error) {
                console.error("Error fetching games:", error);
                setError("Unable to load games. Please try again later.");
            } finally {
                // Stop the loading state whether the request succeeds or fails.
                setLoading(false);
            }
        }

        fetchGames();
    }, []);

    // Fetch detailed information whenever a game is selected.
    useEffect(() => {
        // No request is needed when no game is selected.
        if (!selectedGame) {
            return;
        }

        // Allow the request to be cancelled if another game is selected.
        const controller = new AbortController();

        async function fetchSelectedGameDetails() {
            // Associate the loading state with the selected game.
            setDetailsState({
                gameId: selectedGame.id,
                data: null,
                loading: true,
                error: "",
            });

            try {
                // Fetch game details through the API service.
                // Pass the abort signal to cancel outdated requests.
                const data = await getGameDetails(selectedGame.id, {
                    signal: controller.signal,
                });

                // Only store results if this request is still active.
                if (!controller.signal.aborted) {
                    setDetailsState({
                        gameId: selectedGame.id,
                        data,
                        loading: false,
                        error: "",
                    });
                }
            } catch (error) {
                // Ignore errors caused by cancelling an outdated request.
                if (error.name !== "AbortError" && !controller.signal.aborted) {
                    console.error("Error fetching game details:", error);

                    setDetailsState({
                        gameId: selectedGame.id,
                        data: null,
                        loading: false,
                        error: "Unable to load game details. Please try again.",
                    });
                }
            }
        }

        fetchSelectedGameDetails();

        // Cancel the previous request when the selected game changes or unmounts.
        return () => {
            controller.abort();
        };
    }, [selectedGame]);

    // Only expose details belonging to the currently selected game.
    const isCurrentGame = selectedGame?.id === detailsState.gameId;

    const gameDetails = isCurrentGame ? detailsState.data : null;
    const detailsLoading = isCurrentGame && detailsState.loading;
    const detailsError = isCurrentGame ? detailsState.error : "";

    // Expose game library data and selected-game details to the application.
    return {
        games,
        loading,
        error,
        gameDetails,
        detailsLoading,
        detailsError,
    };
}

export default useGames;