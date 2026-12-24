import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

import {
  AudioLines,
  ArrowLeft,
  ArrowRight,
  Play,
  Disc3,
  Search,
  ExternalLink,
  LayoutDashboard,
  BarChart3,
  Headphones,
  Music2,
  Sparkles
} from 'lucide-react';

import './Results.css';

const PAGES = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Match', icon: BarChart3 },
  { label: 'Artists', icon: Headphones },
  { label: 'Shared', icon: Music2 },
  { label: 'Discover', icon: Sparkles }
];

const norm = s =>
  String(s || '').trim().toLowerCase();

const pct = v =>
  Math.max(0, Math.min(100, Number(v) || 0));

function readResult() {
  try {
    return JSON.parse(
      sessionStorage.getItem('musicTwinResult') || 'null'
    );
  } catch {
    return null;
  }
}

function TrackList({ tracks = [] }) {
  if (!tracks.length) {
    return (
      <p className="rd-muted">
        No matching songs found.
      </p>
    );
  }

  return (
    <div className="rd-tracks">
      {tracks.map((t, i) => (
        <a
          className="rd-track"
          key={`${t.id}-${i}`}
          href={t.spotifyUrl || undefined}
          target="_blank"
          rel="noreferrer"
        >
          {t.image ? (
            <img
              src={t.image}
              alt={t.album || t.name}
              loading="lazy"
            />
          ) : (
            <Disc3 size={42} />
          )}

          <div>
            <strong>{t.name}</strong>
            <small>{t.artist}</small>
          </div>

          <ExternalLink size={14} />
        </a>
      ))}
    </div>
  );
}

export default function Results() {
  const [r] = useState(readResult);

  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('songs');
  const [expanded, setExpanded] = useState(false);
  const [page, setPage] = useState(0);

  const tabsRef = useRef(null);
  const touchStart = useRef(null);

  function goToPage(index) {
    setPage(
      Math.max(0, Math.min(PAGES.length - 1, index))
    );
  }

  useEffect(() => {
    // Mobile pages use the browser's native document scroll.
    if (window.matchMedia('(max-width: 760px)').matches) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    const activeTab =
      tabsRef.current?.querySelector(
        '[aria-current="page"]'
      );

    if (activeTab && tabsRef.current) {
      const container = tabsRef.current;

      container.scrollTo({
        left:
          activeTab.offsetLeft -
          container.offsetLeft -
          container.clientWidth / 2 +
          activeTab.clientWidth / 2,
        behavior: 'smooth'
      });
    }
  }, [page]);

  function handleTouchStart(event) {
    if (
      event.target.closest(
        'input, button, a, textarea, select'
      )
    ) {
      touchStart.current = null;
      return;
    }

    touchStart.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY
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

    if (dx > 75) goToPage(page + 1);
    if (dx < -75) goToPage(page - 1);
  }

  function pageClass(index) {
    return `rd-mobile-section ${
      page === index ? 'rd-active-section' : ''
    }`;
  }

  if (!r) {
    return (
      <main className="rd-page">
        <div className="rd-empty">
          <h1>No comparison found.</h1>

          <a className="rd-button" href="/upload">
            Compare playlists
          </a>
        </div>
      </main>
    );
  }

  const songs = r.sharedSongs || [];
  const artists = r.sharedArtists || [];

  const a = r.topArtistsA || [];
  const b = r.topArtistsB || [];

  const metrics = [
    ['Song overlap', r.songScore, 30, '#b9ff66'],
    ['Artist overlap', r.artistScore, 25, '#bd9cff'],
    ['Artist preference', r.distributionScore, 30, '#ff805e'],
    ['Top artist alignment', r.topArtistScore, 15, '#a9d8ff']
  ];

  const names = [
    ...new Set(
      [...a.slice(0, 5), ...b.slice(0, 5)]
        .map(x => norm(x.name))
    )
  ];

  const rows = names.map(name => ({
    name:
      a.find(x => norm(x.name) === name)?.name ||
      b.find(x => norm(x.name) === name)?.name ||
      name,

    a:
      a.find(x => norm(x.name) === name)?.count ??
      null,

    b:
      b.find(x => norm(x.name) === name)?.count ??
      null
  }));

  const max = Math.max(
    1,
    ...rows.flatMap(x => [x.a || 0, x.b || 0])
  );

  const filteredSongs = songs.filter(t =>
    norm(`${t.name} ${t.artist} ${t.album}`)
      .includes(norm(query))
  );

  const filteredArtists = artists.filter(t =>
    norm(t).includes(norm(query))
  );

  const count =
    tab === 'songs'
      ? filteredSongs.length
      : filteredArtists.length;

  const limit = expanded ? Infinity : 12;

  return (
    <main className="rd-page rd-paginated">

      {/* MAIN NAVIGATION */}

      <nav className="rd-nav">

        <a href="/" className="rd-brand">
          <AudioLines size={24} />
          MUSIC TWIN
        </a>

        <a href="/upload">
          <ArrowLeft size={16} />
          Compare again
        </a>

      </nav>

      {/* MOBILE HEADER */}

      <div className="rd-mobile-header">

        <div className="rd-mobile-names">

          <span>
            {r.nameA} <em>×</em> {r.nameB}
          </span>

          <small>YOUR MUSIC ANALYTICS</small>

        </div>

        <div
          className="rd-mobile-tabs"
          ref={tabsRef}
          aria-label="Analytics pages"
        >

          {PAGES.map(({ label, icon: Icon }, index) => (
            <button
              key={label}
              className={
                page === index ? 'active' : ''
              }
              aria-current={
                page === index ? 'page' : undefined
              }
              onClick={() => goToPage(index)}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}

        </div>

        <div className="rd-mobile-progress">

          {PAGES.map((item, index) => (
            <button
              key={item.label}
              className={
                index <= page ? 'completed' : ''
              }
              aria-label={`Go to ${item.label}`}
              onClick={() => goToPage(index)}
            />
          ))}

        </div>

      </div>

      {/* ANALYTICS CONTENT */}

      <div
        className="rd-container"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchStart.current = null;
        }}
      >

        {/* PAGE 1 — OVERVIEW */}

        <div className={pageClass(0)}>

          <header className="rd-heading">

            <span className="rd-label">
              YOUR SHARED SOUNDTRACK / ANALYTICS
            </span>

            <h1>
              {r.nameA} <em>×</em> {r.nameB}
            </h1>

            <p className="rd-muted">
              {r.isDemo
                ? 'Demo comparison'
                : r.source === 'manual'
                  ? 'Based on your manually entered playlists'
                  : 'Based on your selected Spotify playlists'}
            </p>

          </header>

          <div className="rd-overview">

            <section className="rd-panel rd-score">

              <div className="rd-ring">

                <svg
                  viewBox="0 0 160 160"
                  aria-hidden="true"
                >

                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    stroke="#30332a"
                    strokeWidth="9"
                    fill="none"
                  />

                  <motion.circle
                    cx="80"
                    cy="80"
                    r="70"
                    stroke="#b9ff66"
                    strokeWidth="9"
                    fill="none"
                    strokeLinecap="round"
                    transform="rotate(-90 80 80)"
                    strokeDasharray={`${2 * Math.PI * 70}`}
                    initial={{
                      strokeDashoffset: 2 * Math.PI * 70
                    }}
                    animate={{
                      strokeDashoffset:
                        2 * Math.PI * 70 *
                        (1 - pct(r.score) / 100)
                    }}
                    transition={{ duration: 1.2 }}
                  />

                </svg>

                <strong>{r.score}%</strong>

              </div>

              <div>

                <span className="rd-label">
                  PLAYLIST SIMILARITY
                </span>

                <h2>{r.title}</h2>

                <p>{r.description}</p>

                <a
                  className="rd-button"
                  href="/wrapped"
                >
                  <Play size={16} />
                  Replay your story
                </a>

              </div>

            </section>

            <div className="rd-stats">

              {[
                [
                  r.totalTracksA,
                  `${r.nameA}'s entries`
                ],
                [
                  r.totalTracksB,
                  `${r.nameB}'s entries`
                ],
                [songs.length, 'Shared songs'],
                [artists.length, 'Shared artists']
              ].map(([v, l], i) => (

                <div
                  className="rd-panel rd-stat"
                  key={i}
                >
                  <span>{l}</span>
                  <strong>{v ?? '—'}</strong>
                </div>

              ))}

            </div>

          </div>

        </div>

        {/* PAGES 2 AND 3 */}

        <div className="rd-columns rd-analysis-pair">

          {/* PAGE 2 — MATCH */}

          <section
            className={`rd-panel ${pageClass(1)}`}
          >

            <span className="rd-label">
              01 / SIMILARITY
            </span>

            <h2>Compatibility breakdown</h2>

            {metrics.map(
              ([label, value, weight, color]) => (

                <div
                  className="rd-metric"
                  key={label}
                >

                  <div>

                    <span>
                      {label}
                      <small> · {weight}% weight</small>
                    </span>

                    <strong>
                      {value == null
                        ? 'N/A'
                        : `${value}%`}
                    </strong>

                  </div>

                  <div className="rd-bar">

                    <motion.div
                      style={{ background: color }}
                      initial={{ width: 0 }}
                      animate={{
                        width: `${pct(value)}%`
                      }}
                      transition={{ duration: 1 }}
                    />

                  </div>

                </div>

              )
            )}

            <p className="rd-muted">
              A custom playlist similarity score,
              not a measure of relationship compatibility.
            </p>

          </section>

          {/* PAGE 3 — ARTISTS */}

          <section
            className={`rd-panel ${pageClass(2)}`}
          >

            <span className="rd-label">
              02 / ARTISTS
            </span>

            <h2>Artist comparison</h2>

            <div className="rd-legend">
              <span>{r.nameA}</span>
              <span>{r.nameB}</span>
            </div>

            {rows.map(x => (

              <div
                className="rd-artist"
                key={x.name}
              >

                <strong>{x.name}</strong>

                {[x.a, x.b].map((v, i) => (

                  <div
                    className="rd-artist-bar"
                    key={i}
                  >

                    <div className="rd-bar">

                      <div
                        style={{
                          width: `${(v || 0) / max * 100}%`,
                          background:
                            i ? '#bd9cff' : '#b9ff66'
                        }}
                      />

                    </div>

                    <small>{v ?? '—'}</small>

                  </div>

                ))}

              </div>

            ))}

            <p className="rd-muted">
              Artist appearances, not play counts.
              — means absent from the available
              top-artist data.
            </p>

          </section>

        </div>

        {/* PAGE 4 — SHARED MUSIC */}

        <section
          className={`rd-panel ${pageClass(3)}`}
        >

          <span className="rd-label">
            03 / COMMON GROUND
          </span>

          <h2>Explore your shared music</h2>

          <div className="rd-tools">

            <div className="rd-tabs">

              {['songs', 'artists'].map(t => (

                <button
                  key={t}
                  aria-pressed={tab === t}
                  onClick={() => {
                    setTab(t);
                    setExpanded(false);
                  }}
                >

                  {t === 'songs'
                    ? `Songs (${songs.length})`
                    : `Artists (${artists.length})`}

                </button>

              ))}

            </div>

            <label className="rd-search">

              <Search size={17} />

              <input
                aria-label="Search shared music"
                placeholder="Search shared music"
                value={query}
                onChange={e => {
                  setQuery(e.target.value);
                  setExpanded(false);
                }}
              />

            </label>

          </div>

          <div className="rd-list-scroll">

            {tab === 'songs' ? (

              <TrackList
                tracks={filteredSongs.slice(0, limit)}
              />

            ) : (

              <div className="rd-tags">

                {filteredArtists
                  .slice(0, limit)
                  .map(x => (
                    <span key={x}>{x}</span>
                  ))}

                {!count && (
                  <p>No matching artists.</p>
                )}

              </div>

            )}

          </div>

          <div className="rd-list-footer">

            <span>
              {Math.min(count, limit)} of {count} matches
            </span>

            {count > 12 && (

              <button
                className="rd-outline"
                onClick={() => setExpanded(v => !v)}
              >
                {expanded ? 'Show less' : 'Show all'}
              </button>

            )}

          </div>

        </section>

        {/* PAGE 5 — DISCOVERY */}

        <section
          className={`rd-panel ${pageClass(4)}`}
        >

          <span className="rd-label">
            04 / DISCOVERY
          </span>

          <h2>Songs you should exchange</h2>

          <p className="rd-muted">
            Different playlists. New favourites waiting
            to be discovered.
          </p>

          <div
            className="rd-columns"
            style={{ marginTop: 20 }}
          >

            <div>

              <h3>For {r.nameA}</h3>

              <TrackList
                tracks={r.recommendationsForA || []}
              />

            </div>

            <div>

              <h3>For {r.nameB}</h3>

              <TrackList
                tracks={r.recommendationsForB || []}
              />

            </div>

          </div>

          <div
            className="rd-actions"
            style={{ marginTop: 24 }}
          >

            <a
              className="rd-button"
              href="/wrapped"
            >
              <Play size={16} />
              Replay story
            </a>

            <a
              className="rd-outline"
              href="/upload"
            >
              Compare again
            </a>

          </div>

        </section>

      </div>

      {/* MOBILE BOTTOM NAVIGATION */}

      <footer className="rd-mobile-footer">

        <div className="rd-mobile-pagination">

          <button
            className="rd-page-arrow"
            onClick={() => goToPage(page - 1)}
            disabled={page === 0}
            aria-label="Previous analytics page"
          >
            <ArrowLeft size={20} />
          </button>

          <div
            className="rd-page-indicator"
            aria-live="polite"
          >

            <strong>{PAGES[page].label}</strong>

            <small>
              {String(page + 1).padStart(2, '0')}
              {' / '}
              {String(PAGES.length).padStart(2, '0')}
            </small>

          </div>

          <button
            className="rd-page-arrow rd-next-arrow"
            onClick={() => goToPage(page + 1)}
            disabled={page === PAGES.length - 1}
            aria-label="Next analytics page"
          >
            <ArrowRight size={20} />
          </button>

        </div>

        <div className="rd-swipe-hint">
          Swipe or tap to explore
        </div>

      </footer>

    </main>
  );
}