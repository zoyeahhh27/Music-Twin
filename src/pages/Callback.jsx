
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

  const title =
    status === "success"
      ? "YOU’RE IN SYNC."
      : status === "error"
        ? "LET’S TRY AGAIN."
        : "CONNECTING.";

  return (
    <main className="mt-callback">
      <header className="mt-callback-header">
        <div className="mt-callback-brand">
          <AudioLines size={29} strokeWidth={2.5} aria-hidden="true" />
          <span>MUSIC<span>TWIN.</span></span>
        </div>
      </header>

      <section
        className="mt-callback-content"
        aria-busy={status === "loading"}
      >
        <div className={`mt-callback-record is-${status}`} aria-hidden="true">
          <div className="mt-callback-record-center">
            {status === "loading" && <LoaderCircle size={32} className="mt-callback-spinner" />}
            {status === "success" && <CheckCircle2 size={36} />}
            {status === "error" && <AlertCircle size={36} />}
          </div>
        </div>

        <div role="status" aria-live="polite" className="mt-callback-copy">
          <h1>{title}</h1>
          <p>{message}</p>
        </div>

        {status === "error" && (
          <button
            type="button"
            className="mt-callback-button"
            onClick={() => {
              window.location.replace("/upload");
            }}
          >
            Back to Spotify connection
          </button>
        )}
      </section>

      <style>{`
        .mt-callback {
          --cb-ink: #141414;
          --cb-green: #1ed760;
          --cb-paper: #f3f0e7;
          min-height: 100vh;
          min-height: 100dvh;
          display: flex;
          flex-direction: column;
          background: var(--cb-paper);
          color: var(--cb-ink);
          font-family: 'Space Grotesk', sans-serif;
        }

        .mt-callback-header {
          display: flex;
          align-items: center;
          padding: 19px clamp(20px, 6vw, 88px);
          min-height: 72px;
          border-bottom: 1px solid var(--cb-ink);
        }

        .mt-callback-brand {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 23px;
          font-weight: 700;
          letter-spacing: -1.5px;
          white-space: nowrap;
        }

        .mt-callback-brand > span > span {
          color: #168c43;
        }

        .mt-callback-content {
          display: flex;
          flex: 1;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          gap: 24px;
          padding: 32px 20px 56px;
          width: 100%;
          max-width: 760px;
          margin: 0 auto;
        }

        .mt-callback-record {
          display: grid;
          place-items: center;
          width: clamp(112px, 24vw, 168px);
          aspect-ratio: 1;
          border: 2px solid var(--cb-ink);
          border-radius: 50%;
          background: repeating-radial-gradient(
            circle, #171717 0px 5px, #303030 6px 7px
          );
          box-shadow: 5px 6px 0 #14141418;
        }

        .mt-callback-record-center {
          width: 49%;
          aspect-ratio: 1;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: var(--cb-green);
          color: var(--cb-ink);
        }

        .mt-callback-record.is-error .mt-callback-record-center {
          background: #ffc8c7;
        }

        .mt-callback-record-center svg {
          width: 48%;
          height: 48%;
        }

        .mt-callback-copy {
          max-width: 100%;
          overflow-wrap: anywhere;
        }

        .mt-callback-copy h1 {
          font-family: 'Anton', 'Arial Narrow', sans-serif;
          font-weight: 400;
          font-size: clamp(38px, 7vw, 88px);
          line-height: 1.05;
          letter-spacing: -.025em;
        }

        .mt-callback-copy p {
          margin-top: 14px;
          font-size: clamp(14px, 2vw, 17px);
          line-height: 1.6;
          color: #55554d;
        }

        .mt-callback-button {
          max-width: 100%;
          min-height: 48px;
          padding: 13px 22px;
          border: 1px solid var(--cb-ink);
          border-radius: 999px;
          background: var(--cb-green);
          color: var(--cb-ink);
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .mt-callback-button:hover {
          background: var(--cb-ink);
          color: var(--cb-paper);
        }

        .mt-callback-button:focus-visible {
          outline: 3px solid #168c43;
          outline-offset: 4px;
        }

        .mt-callback-spinner {
          animation: mt-callback-spin 1s linear infinite;
        }

        @keyframes mt-callback-spin {
          to { transform: rotate(360deg); }
        }

        @media (prefers-reduced-motion: reduce) {
          .mt-callback-spinner { animation: none; }
        }
      `}</style>
    </main>
  );
}
