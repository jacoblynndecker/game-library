
import { useEffect, useState } from "react";

// Import the centralized profile API function.
import { getProfile } from "../services/api";

function useAuthProfile({
  authLoading,
  isAuthenticated,
  user,
  getAccessTokenSilently,
}) {
  // Stores the user's profile returned by our backend.
  const [profile, setProfile] = useState(null);

  // Tracks which Auth0 account the loaded profile belongs to.
  const [profileAuth0Id, setProfileAuth0Id] = useState(null);

  // Stores an error message if the profile request fails.
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    // Prevents state updates if the component unmounts or the user changes.
    let active = true;

    async function fetchProfile() {
      try {
        // Retrieve an access token from Auth0 for the backend request.
        const token = await getAccessTokenSilently();

        // Fetch the authenticated user's profile through the API service.
        const data = await getProfile(token);

        if (active) {
          // Save the profile and associate it with the current Auth0 account.
          setProfile(data);
          setProfileAuth0Id(user.sub);
          setProfileError("");
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);

        if (active) {
          // Clear the profile but mark the request as finished.
          // This prevents the application from remaining on its loading screen.
          setProfile(null);
          setProfileAuth0Id(user.sub);
          setProfileError("Unable to load your account profile.");
        }
      }
    }

    // Only fetch a profile after Auth0 finishes loading and confirms a user.
    if (!authLoading && isAuthenticated && user?.sub) {
      fetchProfile();
    }

    // Clean up the effect if its dependencies change or it unmounts.
    return () => {
      active = false;
    };
  }, [
    authLoading,
    isAuthenticated,
    user?.sub,
    getAccessTokenSilently,
  ]);

  // Determine whether the current user's profile is still being fetched.
  const profileLoading =
    !authLoading &&
    isAuthenticated &&
    Boolean(user?.sub) &&
    profileAuth0Id !== user.sub;

  // Return the profile data and loading/error states to the component using this hook.
  return {
    profile,
    profileAuth0Id,
    profileLoading,
    profileError,
  };
}

export default useAuthProfile;
