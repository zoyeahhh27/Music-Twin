
import { useEffect, useState } from "react";

import {
  AudioLines,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  handleSpotifyCallback,
} from "../utils/spotifyAuth";

export default function Callback() {
  const [message, setMessage] = useState(
    "Connecting to Spotify..."
  );

  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let active = true;
    let timer;

    async function authenticate() {
      try {
        await handleSpotifyCallback();

        if (!active) return;

        setStatus("success");

        setMessage(
          "Spotify connected successfully!"
        );

        timer = setTimeout(() => {
          window.location.replace("/upload");
        }, 1200);

      } catch (err) {
        if (!active) return;

        setStatus("error");
        setMessage(err.message);
      }
    }

    authenticate();

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#090a08",
        color: "#b9ff66",
        display: "grid",
        placeItems: "center",
        textAlign: "center",
        padding: "24px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "24px",
          maxWidth: "450px",
        }}
      >
        <AudioLines size={55} />

        <h1
          style={{
            fontSize: "40px",
            letterSpacing: "-2px",
          }}
        >
          MUSIC TWIN
        </h1>

        {status === "loading" && (
          <LoaderCircle
            size={40}
            className="spotify-spinner"
          />
        )}

        {status === "success" && (
          <CheckCircle2 size={50} />
        )}

        {status === "error" && (
          <AlertCircle
            size={45}
            color="#ff7777"
          />
        )}

        <p
          style={{
            color:
              status === "error"
                ? "#ff7777"
                : "#ffffff",
            lineHeight: 1.6,
          }}
        >
          {message}
        </p>

        {status === "error" && (
          <button
            onClick={() => {
              window.location.replace("/upload");
            }}
            style={{
              background: "#b9ff66",
              color: "#090a08",
              border: "none",
              padding: "15px 30px",
              borderRadius: "50px",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            BACK TO SPOTIFY CONNECTION
          </button>
        )}

        <style>{`
          .spotify-spinner {
            animation: spotify-spin 1s linear infinite;
          }

          @keyframes spotify-spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </div>
    </main>
  );
}
