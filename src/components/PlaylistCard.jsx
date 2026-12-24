import {
  Link2,
  CheckCircle2,
} from "lucide-react";

import { motion } from "framer-motion";

export function isValidPlaylist(url) {
  try {
    const parsed = new URL(url.trim());

    return (
      parsed.protocol === "https:" &&
      parsed.hostname === "open.spotify.com" &&
      /^\/playlist\/[a-zA-Z0-9]{22}\/?$/.test(
        parsed.pathname
      )
    );
  } catch {
    return false;
  }
}

export default function PlaylistCard({
  number,
  title,
  subtitle,
  name,
  setName,
  url,
  setUrl,
  variant,
  artwork,
  disabled = false,
}) {
  const valid = isValidPlaylist(url);

  return (
    <motion.article
      className={`playlist-card ${variant}`}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >

      <div className="playlist-card-top">
        <span>PERSON / {number}</span>
      </div>

      {/* DECORATIVE ARTWORK */}

      <div className="playlist-artwork">
        <img
          src={artwork}
          alt=""
        />
      </div>

      <h3>
        {name.trim()
          ? `${name.trim()}'s playlist`
          : title}
      </h3>

      <p className="playlist-subtitle">
        {subtitle}
      </p>

      {/* NAME INPUT */}

      <label htmlFor={`playlist-name-${number}`}>
        Your name
      </label>

      <input
        id={`playlist-name-${number}`}
        type="text"
        placeholder="Enter your name"
        value={name}
        disabled={disabled}
        onChange={(e) => setName(e.target.value)}
      />

      {/* PLAYLIST INPUT */}

      <label htmlFor={`playlist-url-${number}`}>
        Spotify playlist
      </label>

      <div className="playlist-input">
        <Link2 size={17} />

        <input
          id={`playlist-url-${number}`}
          type="url"
          placeholder="Paste your Spotify playlist link"
          value={url}
          disabled={disabled}
          aria-invalid={Boolean(url && !valid)}
          onChange={(e) => setUrl(e.target.value)}
        />

        {valid && <CheckCircle2 size={19} />}
      </div>

      <div
        className="playlist-validation"
        aria-live="polite"
      >
        {url && (
          <span
            className={
              valid ? "valid-link" : "invalid-link"
            }
          >
            {valid
              ? "Valid playlist link"
              : "Please enter a valid Spotify playlist URL"}
          </span>
        )}
      </div>

    </motion.article>
  );
}