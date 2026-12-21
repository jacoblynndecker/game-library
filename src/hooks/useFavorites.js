
import { useEffect, useRef, useState } from "react";

// Import centralized favorites API functions.
import { getFavorites, saveFavorites } from "../services/api";

function useFavorites({
    authLoading,
    isAuthenticated,
    user,
    profile,
    profileAuth0Id,
    getAccessTokenSilently,
}) {
    // Load guest favorites from local storage when the hook first runs.
    const [favorites, setFavorites] = useState(() => {
        const savedFavorites = localStorage.getItem("favorites");

        return savedFavorites ? JSON.parse(savedFavorites) : [];
    });

    // Tracks which authenticated user's favorites have finished loading.
    const [favoritesLoadedForUser, setFavoritesLoadedForUser] = useState(null);

    // Tracks the last favorites value successfully synchronized with Neon.
    const favoritesSyncedWithNeon = useRef(null);

    // Add a game to favorites or remove it if it is already saved.
    function toggleFavorite(gameId) {
        setFavorites((prevFavorites) =>
            prevFavorites.includes(gameId)
                ? prevFavorites.filter((id) => id !== gameId)
                : [...prevFavorites, gameId],
        );
    }

    // Fetch the authenticated user's favorites from Neon.
    useEffect(() => {
        async function fetchUserFavorites() {
            try {
                // Retrieve an access token for the backend request.
                const token = await getAccessTokenSilently();

                // Fetch favorites through the API service.
                const data = await getFavorites(token);

                // Remember which favorites were loaded from Neon.
                favoritesSyncedWithNeon.current = JSON.stringify(data.favorites);

                // Update the application with the account's favorites.
                setFavorites(data.favorites);

                // Mark this user's favorites as loaded.
                setFavoritesLoadedForUser(profile.id);
            } catch (error) {
                console.error("Error fetching user favorites:", error);
            }
        }

        // Only fetch after the matching user's profile is available.
        if (
            !authLoading &&
            isAuthenticated &&
            profileAuth0Id === user?.sub &&
            profile?.id &&
            favoritesLoadedForUser !== profile.id
        ) {
            fetchUserFavorites();
        }
    }, [
        authLoading,
        isAuthenticated,
        user?.sub,
        profile,
        profileAuth0Id,
        getAccessTokenSilently,
        favoritesLoadedForUser,
    ]);

    // Save authenticated user favorites whenever they change.
    useEffect(() => {
        async function updateFavorites() {
            try {
                // Retrieve an access token for the backend request.
                const token = await getAccessTokenSilently();

                // Save favorites through the API service.
                await saveFavorites(token, favorites);

                // Update the last successfully synchronized favorites value.
                favoritesSyncedWithNeon.current = JSON.stringify(favorites);
            } catch (error) {
                console.error("Error saving user favorites:", error);
            }
        }

        // Avoid saving before favorites have loaded for this account.
        // Also avoid unnecessary requests when favorites have not changed.
        if (
            isAuthenticated &&
            profileAuth0Id === user?.sub &&
            profile?.id &&
            favoritesLoadedForUser === profile.id &&
            favoritesSyncedWithNeon.current !== JSON.stringify(favorites)
        ) {
            updateFavorites();
        }
    }, [
        favorites,
        isAuthenticated,
        user?.sub,
        profile,
        profileAuth0Id,
        getAccessTokenSilently,
        favoritesLoadedForUser,
    ]);

    // Expose favorites and their setters to the rest of the application.
    return {
        favorites,
        setFavorites,
        toggleFavorite,
        favoritesLoadedForUser,
        setFavoritesLoadedForUser,
    };
}

export default useFavorites;
