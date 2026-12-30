
import { useEffect, useState, } from "react";

// Import centralized settings API functions.
import { getSettings, saveSettings } from "../services/api";

function useUserSettings({
    authLoading,
    isAuthenticated,
    user,
    profile,
    profileAuth0Id,
    getAccessTokenSilently,
    wasAuthenticated,
}) {
    // Load the guest's saved preferences when the hook first runs.
    const [darkMode, setDarkMode] = useState(() => {
        return localStorage.getItem("darkMode") === "true";
    });

    const [gridSize, setGridSize] = useState(() => {
        const savedGridSize = localStorage.getItem("gridSize");

        return ["small", "medium", "large"].includes(savedGridSize)
            ? savedGridSize
            : "medium";
    });

    // Tracks whether the current user's settings have finished loading.
    const [settingsLoadedForUser, setSettingsLoadedForUser] = useState(null);

    // Fetch the authenticated user's settings from Neon.
    useEffect(() => {
        async function fetchSettings() {
            try {
                // Retrieve an access token for the backend request.
                const token = await getAccessTokenSilently();

                // Fetch the user's settings through the API service.
                const data = await getSettings(token);

                // If this is a new settings record, migrate the guest's preferences.
                if (data.is_new) {
                    await saveSettings(token, {
                        darkMode,
                        gridSize,
                    });
                } else {
                    // Otherwise, restore the preferences saved in Neon.
                    setDarkMode(data.dark_mode);
                    setGridSize(data.grid_size);
                }

                // Mark the current user's settings as loaded.
                setSettingsLoadedForUser(profile.id);
            } catch (error) {
                console.error("Error fetching user settings:", error);
            }
        }

        // Only fetch settings after the matching user's profile is available.
        if (
            !authLoading &&
            isAuthenticated &&
            profileAuth0Id === user?.sub &&
            profile?.id &&
            settingsLoadedForUser !== profile.id
        ) {
            fetchSettings();
        }
    }, [
        authLoading,
        isAuthenticated,
        user?.sub,
        profile,
        profileAuth0Id,
        getAccessTokenSilently,
        darkMode,
        gridSize,
        settingsLoadedForUser,
    ]);

    // Save dark mode preference locally when using the app as a guest.
    useEffect(() => {
        if (!authLoading && !isAuthenticated && !wasAuthenticated) {
            localStorage.setItem("darkMode", darkMode);
        }
    }, [darkMode, authLoading, isAuthenticated, wasAuthenticated]);

    // Save grid size preference locally when using the app as a guest.
    useEffect(() => {
        if (!authLoading && !isAuthenticated && !wasAuthenticated) {
            localStorage.setItem("gridSize", gridSize);
        }
    }, [gridSize, authLoading, isAuthenticated, wasAuthenticated]);

    // Save authenticated user settings whenever they change.
    useEffect(() => {
        async function updateSettings() {
            try {
                // Retrieve an access token for the backend request.
                const token = await getAccessTokenSilently();

                // Save the updated preferences through the API service.
                await saveSettings(token, {
                    darkMode,
                    gridSize,
                });
            } catch (error) {
                console.error("Error saving user settings:", error);
            }
        }

        // Only save after this user's settings have finished loading.
        if (
            isAuthenticated &&
            profileAuth0Id === user?.sub &&
            profile?.id &&
            settingsLoadedForUser === profile.id
        ) {
            updateSettings();
        }
    }, [
        darkMode,
        gridSize,
        isAuthenticated,
        user?.sub,
        profile,
        profileAuth0Id,
        getAccessTokenSilently,
        settingsLoadedForUser,
    ]);

    // Expose preferences and setters so App and child components can use them.
    return {
        darkMode,
        setDarkMode,
        gridSize,
        setGridSize,
        settingsLoadedForUser,
        setSettingsLoadedForUser,
    };
}

export default useUserSettings;
