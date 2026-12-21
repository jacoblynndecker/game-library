// Send a request to the backend and handle unsuccessful responses.
async function apiRequest(endpoint, options = {}) {
    const response = await fetch(endpoint, options);

    // Throw an error if the backend returns an unsuccessful status.
    if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
    }

    // Return the response data to the calling function.
    return response.json();
}

// Create authorization headers for authenticated requests.
function getAuthHeaders(token) {
    return {
        Authorization: `Bearer ${token}`,
    };
}

// Fetch the authenticated user's profile.
export function getProfile(token) {
    return apiRequest("/api/me", {
        headers: getAuthHeaders(token),
    });
}

// Fetch the authenticated user's settings.
export function getSettings(token) {
    return apiRequest("/api/settings", {
        headers: getAuthHeaders(token),
    });
}

// Save the authenticated user's settings.
export function saveSettings(token, settings) {
    return apiRequest("/api/settings", {
        method: "PUT",
        headers: {
            ...getAuthHeaders(token),
            "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
    });
}

// Fetch the authenticated user's favorites.
export function getFavorites(token) {
    return apiRequest("/api/favorites", {
        headers: getAuthHeaders(token),
    });
}

// Save the authenticated user's favorites.
export function saveFavorites(token, favorites) {
    return apiRequest("/api/favorites", {
        method: "PUT",
        headers: {
            ...getAuthHeaders(token),
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ favorites }),
    });
}

// Fetch the complete game library.
export function getGames() {
    return apiRequest("/api/games");
}

// Fetch detailed information for a specific game.
export function getGameDetails(gameId, options = {}) {
    return apiRequest(`/api/games/${gameId}`, options);
}