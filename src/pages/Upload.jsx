import { useState } from "react";
import { motion, MotionConfig } from "framer-motion";

import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import PlaylistCard, {
  isValidPlaylist,
} from "../components/PlaylistCard";

import { loginWithSpotify } from "../utils/spotifyAuth";
import { getPlaylistTracks } from "../utils/spotifyApi";
import { calculateCompatibility } from "../utils/compatibility";
import { demoPlaylists } from "../data/demoPlaylists";

import "./Upload.css";

const SPOTIFY_ENABLED =
  import.meta.env.DEV ||
  import.meta.env.VITE_ENABLE_SPOTIFY === "true";

export default function Upload() {
  const [nameA, setNameA] = useState("");
  const [nameB, setNameB] = useState("");

  const [urlA, setUrlA] = useState("");
  const [urlB, setUrlB] = useState("");

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const connected =
    SPOTIFY_ENABLED &&
    Boolean(sessionStorage.getItem("spotify_access_token"));

  const namesReady =
    Boolean(nameA.trim()) &&
    Boolean(nameB.trim());

  const ready =
    namesReady &&
    connected &&
    isValidPlaylist(urlA) &&
    isValidPlaylist(urlB) &&
    SPOTIFY_ENABLED;

  async function connectSpotify() {
    if (!SPOTIFY_ENABLED) return;

    try {
      setError("");
      await loginWithSpotify();
    } catch (err) {
      setError(err.message);
    }
  }

  function saveResult(
    result,
    firstName,
    secondName,
    source,
    isDemo = false
  ) {
    sessionStorage.setItem(
      "musicTwinResult",
      JSON.stringify({
        ...result,
        nameA: firstName,
        nameB: secondName,
        source,
        isDemo,
      })
    );

    window.location.href = "/wrapped";
  }

  function runDemo() {
    if (loading) return;

    try {
      setLoading(true);
      setError("");

      const { personA, personB } = demoPlaylists;

      const result = calculateCompatibility(
        personA,
        personB
      );

      saveResult(
        result,
        personA.name,
        personB.name,
        "demo",
        true
      );
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  async function compareMusic() {
    if (!ready || loading) return;

    try {
      setLoading(true);
      setError("");

      setStatus("Retrieving your Spotify playlists...");

      const [playlistA, playlistB] = await Promise.all([
        getPlaylistTracks(urlA),
        getPlaylistTracks(urlB),
      ]);

      setStatus("Finding your shared soundtrack...");

      const result = calculateCompatibility(
        playlistA,
        playlistB
      );

      saveResult(
        result,
        nameA.trim(),
        nameB.trim(),
        "spotify",
        false
      );

    } catch (err) {
      setError(err.message);
      setLoading(false);
      setStatus("");
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="upload-page">

        {/* NAVIGATION */}

        <nav className="upload-nav">
          <a href="/" className="upload-brand">
            MUSIC TWIN
          </a>

          <a href="/#about" className="upload-about">
            About
            <ArrowUpRight size={16} />
          </a>
        </nav>

        <div className="upload-container">

          {/* HEADER */}

          <motion.header
            className="upload-header"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1>
              Let's see how well
              <br />
              you vibe.
            </h1>

            <p className="upload-quote">
              The songs we love say things we never do.
            </p>
          </motion.header>

          {/* SPOTIFY STATUS */}

          <div className="spotify-status">

              <img
                src="/spotify-logo.svg"
                alt="Spotify"
              />

              {!SPOTIFY_ENABLED ? (
                <p>
                  Live Spotify comparison is currently
                  unavailable. You can still try the demo.
                </p>
              ) : connected ? (
                <div className="spotify-connected">

                  <CheckCircle2 size={17} />

                  <span>
                    Spotify session available
                  </span>

                  <button
                    onClick={connectSpotify}
                    disabled={loading}
                  >
                    Reconnect
                  </button>

                </div>
              ) : (
                <button
                  className="spotify-connect-button"
                  onClick={connectSpotify}
                  disabled={loading}
                >
                  Connect with Spotify
                  <ArrowUpRight size={16} />
                </button>
              )}

              <p className="spotify-beta-note">
                Spotify comparison is limited to authorized
                development users.
              </p>

          </div>

          {/* PLAYLIST CARDS */}

          <section className="playlist-grid">

            <div className="playlist-column">

              <h2 className="playlist-column-label">
                You
              </h2>

              <PlaylistCard
                  number="01"
                  title="Your playlist"
                  subtitle="The soundtrack to your life."
                  name={nameA}
                  setName={setNameA}
                  url={urlA}
                  setUrl={setUrlA}
                  variant="green-card"
                  artwork="/images/indie.jpeg"
                  disabled={loading || !SPOTIFY_ENABLED}
                />

            </div>

            {/* CENTRAL VINYL */}

            <motion.div
              className="connection-art"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65 }}
            >
              <img
                src="/images/vinyl.jpeg"
                alt="Vintage vinyl record"
              />

              <span>
                TWO PLAYLISTS. ONE FREQUENCY.
              </span>
            </motion.div>

            <div className="playlist-column">

              <h2 className="playlist-column-label">
                Your twin
              </h2>

              <PlaylistCard
                  number="02"
                  title="Their playlist"
                  subtitle="A whole different universe."
                  name={nameB}
                  setName={setNameB}
                  url={urlB}
                  setUrl={setUrlB}
                  variant="red-card"
                  artwork="/images/pop.jpeg"
                  disabled={loading || !SPOTIFY_ENABLED}
                />

            </div>

          </section>

          {/* COMPARE BUTTON */}

          <div className="compare-section">

            <button
              className="compare-button"
              disabled={!ready || loading}
              onClick={compareMusic}
            >
              {loading ? (
                <>
                  Analyzing your music

                  <LoaderCircle
                    className="loading-icon"
                    size={21}
                  />
                </>
              ) : (
                <>
                  Compare our vibes
                  <ArrowRight size={21} />
                </>
              )}
            </button>

            <button
              className="demo-button"
              onClick={runDemo}
              disabled={loading}
            >
              <Sparkles size={14} />
              Just exploring? Try the demo
            </button>

            {status && (
              <p
                className="analysis-status"
                role="status"
              >
                {status}
              </p>
            )}

            {error && (
              <div className="api-error" role="alert">
                {error}
              </div>
            )}

            <p className="demo-notice">
              Two musical worlds, one shared story.
            </p>

          </div>

        </div>

        {/* FOOTER */}

        <footer className="upload-footer">
          <span>MUSIC TWIN — 2026</span>
          <span>Music is a love language.</span>
        </footer>

      </main>
    </MotionConfig>
  );
}