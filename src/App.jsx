import { motion, MotionConfig } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Music2,
  Link2,
  Headphones,
} from "lucide-react";

import "./index.css";
import "./App.css";

import Callback from "./pages/Callback";
import Upload from "./pages/Upload";
import Results from "./pages/Results";
import Wrapped from "./pages/Wrapped";

const GENRES = [
  {
    name: "INDIE / ROCK",
    image: "/images/indie.jpeg",
    color: "#e9b94e",
    number: "01",
  },
  {
    name: "BOLLYWOOD",
    image: "/images/bollywood.jpeg",
    color: "#ef624b",
    number: "02",
  },
  {
    name: "HIP-HOP",
    image: "/images/hiphop.jpeg",
    color: "#c7b5ef",
    number: "03",
  },
  {
    name: "POP",
    image: "/images/pop.jpeg",
    color: "#1ed760",
    number: "04",
  },
];

const STEPS = [
  {
    number: "01",
    icon: Link2,
    title: "DROP YOUR PLAYLIST.",
    text: "Enter the songs that sound most like you, or connect Spotify when available.",
  },
  {
    number: "02",
    icon: Headphones,
    title: "BRING YOUR PERSON.",
    text: "A friend, a crush, a partner. Add their playlist too.",
  },
  {
    number: "03",
    icon: AudioLines,
    title: "FIND YOUR FREQUENCY.",
    text: "Discover your shared songs, favourite artists and music similarity.",
  },
];

function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="mt-home">

        {/* NAVIGATION */}

        <nav className="mt-nav">
          <a href="/" className="mt-brand">
            <AudioLines size={29} strokeWidth={2.5} />
            <span>MUSIC<span>TWIN.</span></span>
          </a>

          <div className="mt-nav-links">
            <a href="#about">ABOUT</a>
            <a href="#how-it-works">HOW IT WORKS</a>
          </div>

          <a href="/upload" className="mt-nav-cta">
            FIND YOUR TWIN
            <ArrowUpRight size={17} />
          </a>
        </nav>

        {/* HERO */}

        <header className="mt-hero">
          <motion.div
            className="mt-hero-copy"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
          >
            <div className="mt-kicker">
              <span className="mt-dot" />
              MUSIC IS A LOVE LANGUAGE.
            </div>

            <h1>
              NEED SOMEONE
              <br />
              TO MATCH
              <br />
              <span>YOUR VIBE?</span>
            </h1>

            <p className="mt-hero-description">
              Different playlists. Shared feelings.
              Discover how closely your music taste
              matches someone else's.
            </p>

            <a className="mt-button" href="/upload">
              FIND YOUR MUSIC TWIN
              <ArrowRight size={22} />
            </a>

            <div className="mt-spotify">
              {(import.meta.env.DEV || import.meta.env.VITE_ENABLE_SPOTIFY === "true") ? (
                <>
                  <span>COMPARE PLAYLISTS FROM</span>
                  <img src="/spotify-logo.svg" alt="Spotify" />
                  <span>OR ADD SONGS MANUALLY</span>
                </>
              ) : (
                <span>COMPARE YOUR SONG LISTS · NO LOGIN REQUIRED</span>
              )}
            </div>
          </motion.div>

          <motion.div
            className="mt-hero-art"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="mt-art-top">
              <span>SIDE A / SIDE B</span>
              <span>VOL. 001 — 2026</span>
            </div>

            <div className="mt-record-frame">
              <img
                src="/images/vinyl.jpeg"
                alt="Vinyl record"
                className="mt-record"
              />

              <div className="mt-record-sticker">
                <Music2 size={25} />
                <span>SAME</span>
                <span>FREQUENCY.</span>
              </div>
            </div>

            <div className="mt-art-bottom">
              <span>GOOD MUSIC. BETTER COMPANY.</span>
              <AudioLines size={28} />
            </div>
          </motion.div>
        </header>

        {/* TYPOGRAPHIC STRIP */}

        <div className="mt-strip">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} aria-hidden={i !== 0}>
              <span>YOUR MUSIC</span>
              <span>✳</span>
              <span>THEIR MUSIC</span>
              <span>✳</span>
              <span>ONE FREQUENCY</span>
              <span>✳</span>
            </div>
          ))}
        </div>

        {/* GENRES */}

        <section className="mt-genres" id="about">
          <div className="mt-section-label">
            <span>01 / THE CONNECTION</span>
            <span>GOOD TASTE IS MEANT TO BE SHARED.</span>
          </div>

          <div className="mt-genre-heading">
            <h2>
              DIFFERENT GENRES.
              <br />
              <span>SAME FREQUENCY.</span>
            </h2>

            <p>
              From late-night indie to Bollywood classics,
              every playlist tells a different story.
              What happens when two stories meet?
            </p>
          </div>

          <div className="mt-genre-grid">
            {GENRES.map((genre) => (
              <motion.article
                key={genre.name}
                className="mt-genre-card"
                whileHover={{ y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <div className="mt-genre-image">
                  <img
                    src={genre.image}
                    alt={`${genre.name} inspired photography`}
                    loading="lazy"
                  />
                  <span className="mt-genre-number">
                    {genre.number}
                  </span>
                </div>

                <div
                  className="mt-genre-caption"
                  style={{ background: genre.color }}
                >
                  <h3>{genre.name}</h3>
                  <Music2 size={21} />
                </div>
              </motion.article>
            ))}
          </div>

          <p className="mt-genre-note">
            Music has no language. Neither does a good connection.
          </p>
        </section>

        {/* SAMPLE SCORE */}

        <section className="mt-preview">
          <div className="mt-preview-copy">
            <div className="mt-section-label">
              02 / YOUR MUSIC STORY
            </div>

            <h2>
              MORE THAN
              <br />
              A NUMBER.
            </h2>

            <p>
              Find the songs you both love, the artists
              you have in common and the music you
              could introduce to each other.
            </p>

            <a href="/upload" className="mt-text-link">
              DISCOVER YOUR CONNECTION
              <ArrowUpRight size={21} />
            </a>
          </div>

          <div className="mt-sample">
            <div className="mt-sample-top">
              <span>MUSIC TWIN.</span>
              <span>SAMPLE REPORT</span>
            </div>

            <div className="mt-sample-names">
              YOU <span>×</span> THEM
            </div>

            <div className="mt-score">
              72<span>%</span>
            </div>

            <div className="mt-sample-title">
              SAME FREQUENCY.
            </div>

            <div className="mt-sample-stats">
              <div>
                <strong>47</strong>
                <span>SHARED SONGS</span>
              </div>
              <div>
                <strong>90</strong>
                <span>SHARED ARTISTS</span>
              </div>
            </div>

            <p className="mt-sample-note">
              Illustrative example. Your results will vary.
            </p>
          </div>
        </section>

        {/* HOW IT WORKS */}

        <section className="mt-how" id="how-it-works">
          <div className="mt-section-label">
            <span>03 / PRESS PLAY</span>
            <span>THREE SIMPLE STEPS</span>
          </div>

          <h2>IT'S THAT SIMPLE.</h2>

          <div className="mt-steps">
            {STEPS.map((step) => {
              const Icon = step.icon;

              return (
                <article className="mt-step" key={step.number}>
                  <div className="mt-step-top">
                    <span>{step.number}.</span>
                    <Icon size={32} strokeWidth={1.5} />
                  </div>

                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* FINAL CTA */}

        <section className="mt-final">
          <span className="mt-final-label">
            EVERY CONNECTION HAS A SOUNDTRACK.
          </span>

          <h2>
            SO, WHO'S
            <br />
            YOUR MUSIC TWIN?
          </h2>

          <a href="/upload" className="mt-button">
            LET'S FIND OUT
            <ArrowRight size={22} />
          </a>
        </section>

        {/* FOOTER */}

        <footer className="mt-footer">
          <a href="/" className="mt-brand">
            <AudioLines size={24} />
            <span>MUSIC<span>TWIN.</span></span>
          </a>

          <p>
            An independent music discovery project.
            Not affiliated with Spotify.
          </p>

          <span>© 2026 MUSIC TWIN</span>
        </footer>
      </main>
    </MotionConfig>
  );
}

function App() {
  const path = window.location.pathname;

  if (path === "/callback") return <Callback />;
  if (path === "/upload") return <Upload />;
  if (path === "/wrapped") return <Wrapped />;
  if (path === "/results") return <Results />;

  return <Home />;
}

export default App;