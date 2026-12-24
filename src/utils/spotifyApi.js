
import {
  getAccessToken,
  refreshAccessToken,
} from "./spotifyAuth";

const BASE_URL = "https://api.spotify.com/v1";
const MAX_RETRIES = 3;

// Delay helper

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Spotify API request handler

async function spotifyRequest(path) {
  const url = new URL(path, BASE_URL + "/");

  // Prevent sending tokens to untrusted URLs
  if (
    url.origin !== "https://api.spotify.com" ||
    !url.pathname.startsWith("/v1/")
  ) {
    throw new Error("Invalid Spotify API URL.");
  }

  let token = await getAccessToken();
  let hasRefreshed = false;
  let retries = 0;

  while (true) {
    console.log(
      "[Spotify API] Request:",
      url.pathname + url.search
    );

    let response;

    try {
      response = await fetch(url.toString(), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (error) {
      if (retries >= MAX_RETRIES) {
        throw new Error(
          "Unable to reach Spotify. Check your internet connection."
        );
      }

      const delay = 1000 * Math.pow(2, retries);
      retries++;

      await sleep(delay);
      continue;
    }

    console.log(
      "[Spotify API] Status:",
      response.status
    );

    // Successful request

    if (response.ok) {
      return response.json();
    }

    // Expired access token

    if (response.status === 401) {
      if (hasRefreshed) {
        throw new Error(
          "Spotify session expired. Please reconnect."
        );
      }

      console.log("[Spotify API] Refreshing token...");

      token = await refreshAccessToken();
      hasRefreshed = true;

      continue;
    }

    // Access denied

    if (response.status === 403) {
      throw new Error(
        "Spotify denied access to this resource."
      );
    }

    // Playlist not found

    if (response.status === 404) {
      throw new Error(
        "Spotify resource not found. Check your playlist link."
      );
    }

    // Rate limit handling

    if (response.status === 429) {
      if (retries >= MAX_RETRIES) {
        throw new Error(
          "Spotify rate limit reached. Please try again later."
        );
      }

      const retryAfter = Number(
        response.headers.get("Retry-After")
      );

      const delay = retryAfter > 0
        ? retryAfter * 1000
        : 1000 * Math.pow(2, retries);

      if (delay > 30000) {
        throw new Error(
          `Spotify rate limit reached. Try again in ${Math.ceil(delay / 1000)} seconds.`
        );
      }

      retries++;

      console.warn(
        `[Spotify API] Rate limited. Retrying in ${delay / 1000}s`
      );

      await sleep(delay);
      continue;
    }

    // Temporary Spotify server errors

    if ([500, 502, 503, 504].includes(response.status)) {
      if (retries >= MAX_RETRIES) {
        throw new Error(
          `Spotify is temporarily unavailable (${response.status}). Please try again shortly.`
        );
      }

      const delay = 1000 * Math.pow(2, retries);

      retries++;

      console.warn(
        `[Spotify API] Server error ${response.status}. Retry ${retries}/${MAX_RETRIES} in ${delay / 1000}s`
      );

      await sleep(delay);
      continue;
    }

    // Other API errors

    throw new Error(
      `Spotify API error: ${response.status}`
    );
  }
}

// Get Spotify user profile

export async function getSpotifyProfile() {
  return spotifyRequest(`${BASE_URL}/me`);
}

// Extract playlist ID

export function extractPlaylistId(url) {
  let parsed;

  try {
    parsed = new URL(url.trim());
  } catch {
    throw new Error("Invalid Spotify playlist link.");
  }

  const match = parsed.pathname.match(
    /^\/playlist\/([a-zA-Z0-9]{22})\/?$/
  );

  if (
    parsed.hostname !== "open.spotify.com" ||
    parsed.protocol !== "https:" ||
    !match
  ) {
    throw new Error("Invalid Spotify playlist link.");
  }

  return match[1];
}

// Retrieve all playlist tracks

export async function getPlaylistTracks(playlistUrl) {
  const id = extractPlaylistId(playlistUrl);

  let next =
    `${BASE_URL}/playlists/${id}/items?limit=50`;

  const tracks = [];
  const visitedPages = new Set();

  let page = 1;

  console.log(
    `[Spotify API] Loading playlist: ${id}`
  );

  while (next) {
    if (visitedPages.has(next)) {
      throw new Error(
        "Spotify returned a repeated playlist page."
      );
    }

    visitedPages.add(next);

    const data = await spotifyRequest(next);

    for (const entry of data.items || []) {
      const track = entry.item || entry.track;

      if (!track || track.type !== "track") {
        continue;
      }

      tracks.push({
        id: track.id,
        name: track.name,

        artist:
          track.artists?.[0]?.name || "Unknown",

        artists:
          track.artists?.map(a => a.name) || [],

        artistIds:
          track.artists?.map(a => a.id) || [],

        album:
          track.album?.name || "",

        image:
          track.album?.images?.[0]?.url || "",

        spotifyUrl:
          track.external_urls?.spotify || "",

        duration:
          track.duration_ms,
      });
    }

    console.log(
      `[Spotify API] Page ${page} complete. Tracks loaded: ${tracks.length}`
    );

    next = data.next;
    page++;
  }

  if (tracks.length === 0) {
    throw new Error(
      "This playlist contains no accessible music tracks."
    );
  }

  console.log(
    `[Spotify API] Playlist complete: ${tracks.length} tracks`
  );

  return {
    id,
    totalTracks: tracks.length,
    tracks,
  };
}
