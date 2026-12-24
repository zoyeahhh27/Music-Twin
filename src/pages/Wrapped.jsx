import { useState, useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useReducedMotion,
} from "framer-motion";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Volume2,
  VolumeX,
  Disc3,
  X,
} from "lucide-react";

import WrappedSlide from "../components/WrappedSlide";
import ShareCard from "../components/ShareCard";

import "./Wrapped.css";

const TOTAL_SLIDES = 10;

const COLORS = {
  black: "#121212",
  cream: "#F3F0E7",
  green: "#1ED760",
  red: "#EB3344",
  lilac: "#D8C7FA",
  yellow: "#FBE786",
};

function readResult() {
  try {
    return JSON.parse(
      sessionStorage.getItem("musicTwinResult") || "null"
    );
  } catch {
    return null;
  }
}

function AnimatedNumber({ value, suffix = "" }) {
  const target = Number(value) || 0;
  const reducedMotion = useReducedMotion();

  const [number, setNumber] = useState(
    reducedMotion ? target : 0
  );

  useEffect(() => {
    if (reducedMotion) {
      setNumber(target);
      return;
    }

    let frame;
    const start = performance.now();

    function update(now) {
      const progress = Math.min(
        (now - start) / 1100,
        1
      );

      const eased = 1 - Math.pow(1 - progress, 3);

      setNumber(Math.round(target * eased));

      if (progress < 1) {
        frame = requestAnimationFrame(update);
      }
    }

    frame = requestAnimationFrame(update);

    return () => cancelAnimationFrame(frame);
  }, [target, reducedMotion]);

  return (
    <>
      {number}{suffix}
    </>
  );
}

/* ALBUM ARTWORK */

function AlbumArt({ track }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="ws-album-art">
      {track?.image && !failed ? (
        <img
          src={track.image}
          alt={`${track.album || track.name} artwork`}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <Disc3 size={54} strokeWidth={1} />
      )}
    </div>
  );
}

/* SPOTIFY ATTRIBUTION */

function SpotifyCredit() {
  return (
    <a
      className="ws-spotify-credit"
      href="https://open.spotify.com/"
      target="_blank"
      rel="noreferrer"
    >
      <img
        src="/spotify-logo.svg"
        alt="Spotify"
      />
    </a>
  );
}

/* SHARED SONGS AND RECOMMENDATIONS */

function SongGrid({ tracks = [], onOpen }) {
  if (!tracks.length) {
    return (
      <p className="ws-empty-note">
        No matching songs found in this comparison.
      </p>
    );
  }

  return (
    <div className="ws-song-grid">
      {tracks.map((track, index) => {
        const content = (
          <>
            <AlbumArt track={track} />

            <div className="ws-song-info">
              <div>
                <strong>{track.name}</strong>
                <p>{track.artist}</p>
              </div>

              {track.spotifyUrl && (
                <ArrowUpRight size={18} />
              )}
            </div>
          </>
        );

        return track.spotifyUrl ? (
          <a
            className="ws-song"
            key={`${track.id}-${index}`}
            href={track.spotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onOpen}
          >
            {content}
          </a>
        ) : (
          <article
            className="ws-song"
            key={`${track.id}-${index}`}
          >
            {content}
          </article>
        );
      })}
    </div>
  );
}

/* ARTIST PROFILE */

function ArtistProfile({
  name,
  artists = [],
  background,
}) {
  return (
    <article
      className="ws-profile"
      style={{ background }}
    >
      <h3>{name}</h3>

      <p>Most represented artists</p>

      {artists.length ? (
        <ol>
          {artists.slice(0, 5).map((artist, index) => (
            <li key={artist.name}>
              <span>{index + 1}.</span>
              <strong>{artist.name}</strong>
              <small>{artist.count}</small>
            </li>
          ))}
        </ol>
      ) : (
        <p>No artist data available.</p>
      )}
    </article>
  );
}

export default function Wrapped() {
  const [result] = useState(readResult);

  const [slide, setSlide] = useState(0);
  const [direction, setDirection] = useState(1);

  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const touchStart = useRef(null);
  const audioRef = useRef(null);
  const fadeRef = useRef(0);

  /* BACKGROUND AUDIO */

  function pauseMusic() {
    cancelAnimationFrame(fadeRef.current);
    audioRef.current?.pause();
  }

  useEffect(() => {
    const audio = audioRef.current;

    return () => {
      cancelAnimationFrame(fadeRef.current);
      audio?.pause();
    };
  }, []);

  async function toggleMusic() {
    const audio = audioRef.current;

    if (!audio) return;

    cancelAnimationFrame(fadeRef.current);

    if (!audio.paused) {
      audio.pause();
      return;
    }

    try {
      setAudioError(false);

      audio.volume = 0;

      await audio.play();

      const start = performance.now();

      function fade(now) {
        if (audio.paused) return;

        const progress = Math.min(
          (now - start) / 1000,
          1
        );

        audio.volume = progress * 0.3;

        if (progress < 1) {
          fadeRef.current = requestAnimationFrame(fade);
        }
      }

      fadeRef.current = requestAnimationFrame(fade);
    } catch {
      setAudioError(true);
      setPlaying(false);
    }
  }

  /* NAVIGATION */

  function next() {
    setDirection(1);
    setSlide(current =>
      Math.min(current + 1, TOTAL_SLIDES - 1)
    );
  }

  function previous() {
    setDirection(-1);
    setSlide(current => Math.max(current - 1, 0));
  }

  function goToSlide(index) {
    setDirection(index >= slide ? 1 : -1);
    setSlide(index);
  }

  useEffect(() => {
    function handleKey(event) {
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") previous();

      if (event.key === "Escape") {
        window.location.href = "/results";
      }
    }

    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  function handleTouchStart(event) {
    if (event.target.closest("a, button, input")) {
      touchStart.current = null;
      return;
    }

    touchStart.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  }

  function handleTouchEnd(event) {
    if (!touchStart.current) return;

    const dx =
      touchStart.current.x -
      event.changedTouches[0].clientX;

    const dy =
      touchStart.current.y -
      event.changedTouches[0].clientY;

    touchStart.current = null;

    if (Math.abs(dy) > Math.abs(dx)) return;

    if (dx > 65) next();
    if (dx < -65) previous();
  }

  /* EMPTY STATE */

  if (!result) {
    return (
      <main className="wrapped-empty">
        <h1>Your story is waiting.</h1>
        <p>Compare two playlists to begin.</p>

        <a href="/upload" className="wrapped-action">
          Compare playlists
          <ArrowRight size={18} />
        </a>
      </main>
    );
  }

  /* LIVE PLAYLIST DATA */

  const sharedSongs = result.sharedSongs || [];
  const sharedArtists = result.sharedArtists || [];

  const topA = result.topArtistsA || [];
  const topB = result.topArtistsB || [];

  const recommendationsA =
    result.recommendationsForA || [];

  const recommendationsB =
    result.recommendationsForB || [];

  const sharedTrack =
    sharedSongs.find(t => t.image && t.spotifyUrl) ||
    sharedSongs[0];

  const normalize = value =>
    String(value || "").trim().toLowerCase();

  const sharedTop = topA.slice(0, 5).filter(a =>
    topB.slice(0, 5).some(
      b => normalize(a.name) === normalize(b.name)
    )
  );

  const artistNames = [
    ...new Set([
      ...topA.slice(0, 4).map(a => normalize(a.name)),
      ...topB.slice(0, 4).map(a => normalize(a.name)),
    ]),
  ];

  const comparisonRows = artistNames.slice(0, 6).map(name => {
    const a = topA.find(
      artist => normalize(artist.name) === name
    );

    const b = topB.find(
      artist => normalize(artist.name) === name
    );

    return {
      name: a?.name || b?.name || name,
      a: a?.count ?? null,
      b: b?.count ?? null,
    };
  });

  const metrics = [
    ["Song overlap", result.songScore, COLORS.green],
    ["Artist overlap", result.artistScore, COLORS.red],
    ["Artist preference", result.distributionScore, COLORS.green],
    ["Top artist alignment", result.topArtistScore, COLORS.red],
  ];

  const slides = [

    /* 01 — COMPATIBILITY REVEAL */

    {
      background: COLORS.black,
      color: COLORS.cream,

      content: (
        <div className="ws-content ws-reveal">

          <p className="ws-label">
            Your playlist compatibility
          </p>

          <p className="ws-names">
            {result.nameA} × {result.nameB}
          </p>

          <div className="ws-big-score">
            <AnimatedNumber
              value={result.score}
              suffix="%"
            />
          </div>

          <h1>{result.title}.</h1>

          <p className="ws-serif">
            {result.description}
          </p>

          <p className="ws-small">
            {result.source === "manual"
              ? "Based on your manually entered playlists."
              : "Based on your selected playlists."}
          </p>

          {result.isDemo && (
            <p className="ws-small">Sample comparison</p>
          )}

          {import.meta.env.DEV && (
  <button
              className="ws-sound-button"
              onClick={toggleMusic}
              type="button"
            >
              {playing ? (
                <VolumeX size={18} />
              ) : (
                <Volume2 size={18} />
              )}
  
              {playing
                ? "Pause background music"
                : "Enjoy with sound"}
            </button>
          )}

        </div>
      ),
    },

    /* 02 — SHARED FREQUENCY */

    {
      background: COLORS.red,
      color: COLORS.black,

      content: (
        <div className="ws-content">

          <h1 className="ws-headline">
            YOUR SHARED
            <br />
            FREQUENCY.
          </h1>

          <p className="ws-serif">
            Different people. Familiar rhythms.
          </p>

          <div className="ws-dual-stats">

            <div>
              <strong>
                <AnimatedNumber
                  value={sharedSongs.length}
                />
              </strong>

              <span>Shared songs</span>
            </div>

            <div>
              <strong>
                <AnimatedNumber
                  value={sharedArtists.length}
                />
              </strong>

              <span>Shared artists</span>
            </div>

          </div>

          <div className="ws-playlist-totals">

            <div>
              <b>{result.totalTracksA ?? "—"}</b>
              <span>{result.nameA}'s playlist entries</span>
            </div>

            <div>
              <b>{result.totalTracksB ?? "—"}</b>
              <span>{result.nameB}'s playlist entries</span>
            </div>

          </div>

        </div>
      ),
    },

    /* 03 — SHARED SOUNDTRACK */

    {
      background: COLORS.cream,
      color: COLORS.black,

      content: (
        <div className="ws-content">

          <h1 className="ws-headline">
            THE SONGS THAT
            <br />
            CONNECT YOU.
          </h1>

          <p className="ws-serif">
            {sharedSongs.length
              ? "A little piece of both your worlds."
              : "Two playlists with different soundtracks."}
          </p>

          <SongGrid
            tracks={sharedSongs.slice(0, 6)}
            onOpen={pauseMusic}
          />

          {result.source === "spotify" && <SpotifyCredit />}

          <a
            className="ws-text-link"
            href="/results"
          >
            Explore all {sharedSongs.length} shared songs
            <ArrowUpRight size={17} />
          </a>

        </div>
      ),
    },

    /* 04 — INDIVIDUAL PROFILES */

    {
      background: COLORS.lilac,
      color: COLORS.black,

      content: (
        <div className="ws-content">

          <h1 className="ws-headline">
            TWO MUSICAL
            <br />
            WORLDS.
          </h1>

          <p className="ws-serif">
            Your playlists tell their own stories.
          </p>

          <div className="ws-profile-grid">

            <ArtistProfile
              name={result.nameA}
              artists={topA}
              background={COLORS.green}
            />

            <ArtistProfile
              name={result.nameB}
              artists={topB}
              background={COLORS.cream}
            />

          </div>

          <p className="ws-small">
            Counts represent artist appearances in your
            playlists, not listening or streaming history.
          </p>

        </div>
      ),
    },

    /* 05 — ARTIST COMPARISON */

    {
      background: COLORS.black,
      color: COLORS.cream,

      content: (
        <div className="ws-content">

          <h1 className="ws-headline">
            DIFFERENT TASTES.
            <br />

            <span className="ws-green">
              FAMILIAR VOICES.
            </span>
          </h1>

          <div className="ws-comparison">

            <div className="ws-comparison-header">
              <span>{result.nameA}</span>
              <span>ARTIST</span>
              <span>{result.nameB}</span>
            </div>

            {comparisonRows.map(row => (
              <div
                className="ws-comparison-row"
                key={row.name}
              >
                <strong className="ws-green">
                  {row.a ?? "—"}
                </strong>

                <span>{row.name}</span>

                <strong className="ws-red">
                  {row.b ?? "—"}
                </strong>
              </div>
            ))}

            {!comparisonRows.length && (
              <p className="ws-empty-note">
                No artist comparison data available.
              </p>
            )}

          </div>

          <p className="ws-serif">
            {sharedTop.length
              ? `You have ${sharedTop.length} of your top-five artists in common.`
              : "Your top artists take you in different directions."}
          </p>

          <p className="ws-small">
            Artist appearances. A dash means the count
            is unavailable in the top-artist data.
          </p>

        </div>
      ),
    },

    /* 06 — TWIN ANTHEM */

    {
      background: COLORS.green,
      color: COLORS.black,

      content: (
        <div className="ws-content">

          <p className="ws-label">
            A featured song from both playlists
          </p>

          <h1 className="ws-headline">
            YOUR TWIN
            <br />
            ANTHEM.
          </h1>

          {sharedTrack ? (
            <div className="ws-anthem">

              <AlbumArt
                key={sharedTrack.id}
                track={sharedTrack}
              />

              <div className="ws-anthem-copy">

                <h2>{sharedTrack.name}</h2>

                <p>{sharedTrack.artist}</p>

                <p className="ws-serif">
                  One song. Two musical worlds.
                </p>

                {sharedTrack.spotifyUrl && (
                  <a
                    className="wrapped-action"
                    href={sharedTrack.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={pauseMusic}
                  >
                    Listen on Spotify
                    <ArrowUpRight size={18} />
                  </a>
                )}

                {result.source === "spotify" && <SpotifyCredit />}

              </div>

            </div>
          ) : (
            <p className="ws-serif">
              No identical songs this time. Maybe your
              next favourite is still waiting to be found.
            </p>
          )}

        </div>
      ),
    },

    /* 07 — COMPATIBILITY BREAKDOWN */

    {
      background: COLORS.cream,
      color: COLORS.black,

      content: (
        <div className="ws-content">

          <h1 className="ws-headline">
            MORE THAN
            <br />
            A NUMBER.
          </h1>

          <p className="ws-serif">
            Here's what connects your music.
          </p>

          <div className="ws-metrics">

            {metrics.map(([label, value, color]) => (
              <div
                className="ws-metric"
                key={label}
              >

                <div className="ws-metric-heading">
                  <span>{label}</span>
                  <strong>
                    {value == null ? "N/A" : `${value}%`}
                  </strong>
                </div>

                <div className="ws-meter">
                  <motion.div
                    style={{ background: color }}
                    initial={{ width: 0 }}
                    animate={{
                      width: `${
                        Math.max(
                          0,
                          Math.min(100, Number(value) || 0)
                        )
                      }%`,
                    }}
                    transition={{ duration: 0.85 }}
                  />
                </div>

              </div>
            ))}

          </div>

          <p className="ws-small">
            Our score measures playlist similarity,
            not relationship compatibility.
          </p>

        </div>
      ),
    },

    /* 08 — FROM YOU TO THEM */

    {
      background: COLORS.red,
      color: COLORS.black,

      content: (
        <div className="ws-content">

          <p className="ws-label">
            From {result.nameA} to {result.nameB}
          </p>

          <h1 className="ws-headline">
            A LITTLE OF
            <br />
            YOUR WORLD.
          </h1>

          <p className="ws-serif">
            Songs you could introduce to {result.nameB}.
          </p>

          <SongGrid
            tracks={recommendationsB.slice(0, 3)}
            onOpen={pauseMusic}
          />

          {result.source === "spotify" && <SpotifyCredit />}

        </div>
      ),
    },

    /* 09 — FROM THEM TO YOU */

    {
      background: COLORS.lilac,
      color: COLORS.black,

      content: (
        <div className="ws-content">

          <p className="ws-label">
            From {result.nameB} to {result.nameA}
          </p>

          <h1 className="ws-headline">
            A LITTLE OF
            <br />
            THEIR WORLD.
          </h1>

          <p className="ws-serif">
            Your next favourite could be right here.
          </p>

          <SongGrid
            tracks={recommendationsA.slice(0, 3)}
            onOpen={pauseMusic}
          />

          {result.source === "spotify" && <SpotifyCredit />}

        </div>
      ),
    },

    /* 10 — SHARE YOUR STORY */

    {
      background: COLORS.yellow,
      color: COLORS.black,

      content: (
        <div className="ws-content ws-ending">

          <h1 className="ws-headline">
            SOME CONNECTIONS
            <br />
            SOUND DIFFERENT.
          </h1>

          <ShareCard result={result} />

          <div className="ws-ending-actions">

            <a
              className="wrapped-action"
              href="/results"
            >
              Detailed analysis
              <ArrowUpRight size={18} />
            </a>

            <a
              className="ws-outline"
              href="/upload"
            >
              Compare again
            </a>

          </div>

        </div>
      ),
    },
  ];

  const current = slides[slide];

  return (
    <MotionConfig reducedMotion="user">

      <main
        className="wrapped-page"
        style={{
          background: current.background,
          color: current.color,
        }}
      >

        {/* EXISTING LOCAL BACKGROUND TRACK */}

        {import.meta.env.DEV && (
<audio
          ref={audioRef}
          src={`${import.meta.env.BASE_URL}audio/story-background.mp3`}
          loop
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => {
            setPlaying(false);
            setAudioError(true);
          }}
        />
)}

        {/* HEADER */}

        <header className="wrapped-header">

          <div className="wrapped-topbar">

            <a href="/" className="ws-brand">
              MUSIC TWIN
            </a>

            <div className="story-header-actions">

              {import.meta.env.DEV && (
<button
                className="story-sound-toggle"
                type="button"
                onClick={toggleMusic}
                aria-label={
                  playing
                    ? "Pause background music"
                    : "Play background music"
                }
                aria-pressed={playing}
              >
                {playing ? (
                  <Volume2 size={20} />
                ) : (
                  <VolumeX size={20} />
                )}
              </button>
)}

              <a
                className="ws-close"
                href="/results"
                aria-label="Close music story"
              >
                <X size={25} />
              </a>

            </div>

          </div>

          <div className="wrapped-progress">

            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Go to slide ${index + 1}`}
                aria-current={
                  index === slide ? "step" : undefined
                }
                className={
                  index <= slide ? "completed" : ""
                }
                onClick={() => goToSlide(index)}
              />
            ))}

          </div>

          {audioError && (
            <p className="ws-audio-error" role="status">
              Background music unavailable.
            </p>
          )}

        </header>

        {/* SLIDE CONTENT */}

        <div
          className="wrapped-stage"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={() => {
            touchStart.current = null;
          }}
        >

          <AnimatePresence mode="wait">

            <WrappedSlide
              key={slide}
              background={current.background}
              color={current.color}
              direction={direction}
            >
              {current.content}
            </WrappedSlide>

          </AnimatePresence>

        </div>

        {/* BOTTOM NAVIGATION */}

        <footer className="wrapped-navigation">

          <button
            type="button"
            onClick={previous}
            disabled={slide === 0}
            aria-label="Previous slide"
          >
            <ArrowLeft size={21} />
          </button>

          <div className="ws-page-count" aria-live="polite">
            {String(slide + 1).padStart(2, "0")}
            {" / "}
            {String(TOTAL_SLIDES).padStart(2, "0")}
          </div>

          {slide === TOTAL_SLIDES - 1 ? (
            <a
              className="ws-next-link"
              href="/results"
              aria-label="Open detailed analysis"
            >
              <ArrowUpRight size={21} />
            </a>
          ) : (
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
            >
              <ArrowRight size={21} />
            </button>
          )}

        </footer>

      </main>

    </MotionConfig>
  );
}