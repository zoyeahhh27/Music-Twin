import { useState } from "react";
import { motion, MotionConfig } from "framer-motion";

import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  LoaderCircle,
  CheckCircle2,
  Link2,
  ListMusic,
} from "lucide-react";

import PlaylistCard, {
  isValidPlaylist,
} from "../components/PlaylistCard";

import { loginWithSpotify } from "../utils/spotifyAuth";
import { getPlaylistTracks } from "../utils/spotifyApi";
import { calculateCompatibility } from "../utils/compatibility";
import { parseManualPlaylist } from "../utils/manualPlaylist";
import { demoPlaylists } from "../data/demoPlaylists";

import "./Upload.css";

const SPOTIFY_ENABLED =
  import.meta.env.DEV ||
  import.meta.env.VITE_ENABLE_SPOTIFY === "true";

function ManualCard({
  title,
  name,
  setName,
  songs,
  setSongs,
  variant,
  artwork,
  disabled,
}) {
  const count = songs
    .split(/\r?\n/)
    .filter(line => line.trim()).length;

  return (
    <article className={`playlist-card ${variant} manual-card`}>

      <img
        className="manual-artwork"
        src={artwork}
        alt=""
      />

      <h2>{title}</h2>

      <label>
        YOUR NAME

        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Enter your name"
          disabled={disabled}
        />
      </label>

      <label>
        YOUR SONGS

        <textarea
          value={songs}
          onChange={e => setSongs(e.target.value)}
          placeholder={
            "Yellow — Coldplay\n505 — Arctic Monkeys\nStarboy — The Weeknd"
          }
          rows={7}
          disabled={disabled}
        />
      </label>

      <div className="manual-card-footer">
        <span>Song — Artist</span>
        <strong>{count} entries</strong>
      </div>

    </article>
  );
}

export default function Upload() {
  const [mode, setMode] = useState(
    import.meta.env.DEV ? "spotify" : "manual"
  );

  const [nameA, setNameA] = useState("");
  const [nameB, setNameB] = useState("");

  const [urlA, setUrlA] = useState("");
  const [urlB, setUrlB] = useState("");

  const [songsA, setSongsA] = useState("");
  const [songsB, setSongsB] = useState("");

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const connected =
    SPOTIFY_ENABLED &&
    Boolean(sessionStorage.getItem("spotify_access_token"));

  const namesReady =
    Boolean(nameA.trim()) &&
    Boolean(nameB.trim());

  const spotifyReady =
    namesReady &&
    connected &&
    isValidPlaylist(urlA) &&
    isValidPlaylist(urlB) &&
    SPOTIFY_ENABLED;

  const manualReady =
    namesReady &&
    Boolean(songsA.trim()) &&
    Boolean(songsB.trim());

  const ready =
    mode === "spotify" ? spotifyReady : manualReady;

  function changeMode(nextMode) {
    setMode(nextMode);
    setError("");
    setStatus("");
  }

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

      let playlistA;
      let playlistB;

      if (mode === "spotify") {

        if (!SPOTIFY_ENABLED) {
          throw new Error(
            "Spotify comparison is currently unavailable."
          );
        }

        setStatus("Retrieving your Spotify playlists...");

        [playlistA, playlistB] = await Promise.all([
          getPlaylistTracks(urlA),
          getPlaylistTracks(urlB),
        ]);

      } else {

        setStatus("Reading your song lists...");

        playlistA = parseManualPlaylist(songsA);
        playlistB = parseManualPlaylist(songsB);

      }

      setStatus("Finding your shared soundtrack...");

      const result = calculateCompatibility(
        playlistA,
        playlistB
      );

      saveResult(
        result,
        nameA.trim(),
        nameB.trim(),
        mode,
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

          {/* COMPARISON MODE */}

          <div
            className="comparison-modes"
            role="group"
            aria-label="Choose comparison method"
          >

            <button
              className={mode === "spotify" ? "active" : ""}
              aria-pressed={mode === "spotify"}
              onClick={() => changeMode("spotify")}
              disabled={loading}
            >
              <Link2 size={18} />
              Spotify Links
            </button>

            <button
              className={mode === "manual" ? "active" : ""}
              aria-pressed={mode === "manual"}
              onClick={() => changeMode("manual")}
              disabled={loading}
            >
              <ListMusic size={18} />
              Manual Playlists
            </button>

          </div>

          {/* SPOTIFY STATUS */}

          {mode === "spotify" ? (
            <div className="spotify-status">

              <img
                src="/spotify-logo.svg"
                alt="Spotify"
              />

              {!SPOTIFY_ENABLED ? (
                <p>
                  Live Spotify comparison is currently
                  unavailable. Try manual playlists instead.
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
          ) : (
            <p className="manual-mode-note">
              One song and artist per line.
              No Spotify account required.
            </p>
          )}

          {/* PLAYLIST CARDS */}

          <section className="playlist-grid">

            <div className="playlist-column">

              <h2 className="playlist-column-label">
                You
              </h2>

              {mode === "spotify" ? (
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
              ) : (
                <ManualCard
                  title="Your playlist"
                  name={nameA}
                  setName={setNameA}
                  songs={songsA}
                  setSongs={setSongsA}
                  variant="green-card"
                  artwork="/images/indie.jpeg"
                  disabled={loading}
                />
              )}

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

              {mode === "spotify" ? (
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
              ) : (
                <ManualCard
                  title="Their playlist"
                  name={nameB}
                  setName={setNameB}
                  songs={songsB}
                  setSongs={setSongsB}
                  variant="red-card"
                  artwork="/images/pop.jpeg"
                  disabled={loading}
                />
              )}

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