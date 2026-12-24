
const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID;
const REDIRECT_URI = import.meta.env.VITE_SPOTIFY_REDIRECT_URI;

const SCOPES = [
  "playlist-read-private",
  "playlist-read-collaborative",
];

let callbackPromise = null;
let refreshPromise = null;

// GENERATE RANDOM STRING

function generateRandomString(length = 64) {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

  const values = crypto.getRandomValues(
    new Uint8Array(length)
  );

  return Array.from(values)
    .map(value => characters[value % characters.length])
    .join("");
}

// GENERATE PKCE CHALLENGE

async function generateChallenge(verifier) {
  const data = new TextEncoder().encode(verifier);

  const digest = await crypto.subtle.digest(
    "SHA-256",
    data
  );

  return btoa(
    String.fromCharCode(...new Uint8Array(digest))
  )
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

// SAVE TOKENS

function saveTokens(data) {
  sessionStorage.setItem(
    "spotify_access_token",
    data.access_token
  );

  if (data.refresh_token) {
    sessionStorage.setItem(
      "spotify_refresh_token",
      data.refresh_token
    );
  }

  sessionStorage.setItem(
    "spotify_expires_at",
    String(Date.now() + data.expires_in * 1000)
  );
}

// LOGIN WITH SPOTIFY

export async function loginWithSpotify() {
  if (!CLIENT_ID || !REDIRECT_URI) {
    throw new Error(
      "Spotify environment variables are missing."
    );
  }

  const verifier = generateRandomString();
  const challenge = await generateChallenge(verifier);
  const state = generateRandomString(32);

  sessionStorage.setItem("spotify_verifier", verifier);
  sessionStorage.setItem("spotify_state", state);

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: "code",
    redirect_uri: REDIRECT_URI,
    code_challenge_method: "S256",
    code_challenge: challenge,
    state,
    scope: SCOPES.join(" "),
  });

  window.location.href =
    `https://accounts.spotify.com/authorize?${params.toString()}`;
}

// EXCHANGE AUTHORIZATION CODE

async function exchangeAuthorizationCode() {
  const params = new URLSearchParams(
    window.location.search
  );

  const code = params.get("code");
  const returnedState = params.get("state");
  const error = params.get("error");

  if (error) {
    throw new Error(
      `Spotify authorization failed: ${error}`
    );
  }

  const savedState = sessionStorage.getItem(
    "spotify_state"
  );

  const verifier = sessionStorage.getItem(
    "spotify_verifier"
  );

  if (
    !code ||
    !verifier ||
    !savedState ||
    !returnedState ||
    returnedState !== savedState
  ) {
    throw new Error(
      "Spotify session expired or callback is invalid. Please reconnect."
    );
  }

  const response = await fetch(
    "https://accounts.spotify.com/api/token",
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/x-www-form-urlencoded",
      },

      body: new URLSearchParams({
        client_id: CLIENT_ID,
        grant_type: "authorization_code",
        code,
        redirect_uri: REDIRECT_URI,
        code_verifier: verifier,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error_description ||
      data.error ||
      "Spotify token exchange failed."
    );
  }

  saveTokens(data);

  sessionStorage.removeItem("spotify_verifier");
  sessionStorage.removeItem("spotify_state");

  return data;
}

// HANDLE CALLBACK ONLY ONCE

export function handleSpotifyCallback() {
  if (!callbackPromise) {
    callbackPromise = exchangeAuthorizationCode();
  }

  return callbackPromise;
}

// REFRESH ACCESS TOKEN

async function requestNewToken() {
  const refreshToken = sessionStorage.getItem(
    "spotify_refresh_token"
  );

  if (!refreshToken) {
    throw new Error(
      "Spotify session expired. Please reconnect."
    );
  }

  const response = await fetch(
    "https://accounts.spotify.com/api/token",
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/x-www-form-urlencoded",
      },

      body: new URLSearchParams({
        client_id: CLIENT_ID,
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    if (data.error === "invalid_grant") {
      logoutSpotify();
    }

    throw new Error(
      data.error_description ||
      "Unable to refresh Spotify session. Please reconnect."
    );
  }

  saveTokens(data);

  return data.access_token;
}

export function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = requestNewToken().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

// GET VALID ACCESS TOKEN

export async function getAccessToken() {
  const token = sessionStorage.getItem(
    "spotify_access_token"
  );

  const expiresAt = Number(
    sessionStorage.getItem("spotify_expires_at") || 0
  );

  if (token && Date.now() < expiresAt - 60000) {
    return token;
  }

  return refreshAccessToken();
}

// LOGOUT

export function logoutSpotify() {
  [
    "spotify_access_token",
    "spotify_refresh_token",
    "spotify_expires_at",
    "spotify_verifier",
    "spotify_state",
  ].forEach(key => sessionStorage.removeItem(key));
}
