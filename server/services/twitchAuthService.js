// ==================================================
// TWITCH ACCESS TOKEN CACHE
// ==================================================

// Store the current Twitch access token and its expiration time.
let accessToken = null;
let tokenExpiration = null;

// ==================================================
// TWITCH AUTHENTICATION
// ==================================================

// Retrieve a valid Twitch access token for IGDB requests.
export async function getIgdbAccessToken() {
    // Reuse the cached token if it has more than one minute remaining.
    if (accessToken && tokenExpiration > Date.now() + 60_000) {
        return accessToken;
    }

    // Retrieve Twitch application credentials from environment variables.
    const clientId = process.env.IGDB_CLIENT_ID;
    const clientSecret = process.env.IGDB_CLIENT_SECRET;

    // Ensure the required credentials are available.
    if (!clientId || !clientSecret) {
        throw new Error("IGDB credentials are missing");
    }

    // Prepare the Twitch authentication request.
    const params = new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "client_credentials",
    });

    // Request a new Twitch access token.
    const response = await fetch(
        "https://id.twitch.tv/oauth2/token",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: params,
        }
    );

    // Handle unsuccessful authentication requests.
    if (!response.ok) {
        const errorDetails = await response.text();

        throw new Error(
            `Twitch authentication failed (${response.status}): ${errorDetails}`
        );
    }

    // Parse and validate the Twitch response.
    const data = await response.json();

    if (
        !data.access_token ||
        !Number.isFinite(data.expires_in) ||
        data.expires_in <= 0
    ) {
        throw new Error("Invalid Twitch token response");
    }

    // Cache the access token and calculate its expiration time.
    accessToken = data.access_token;
    tokenExpiration = Date.now() + data.expires_in * 1000;

    return accessToken;
}