import { useState } from "react";
import { Download } from "lucide-react";

export default function ShareCard({ result }) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  const songs = result.sharedSongs?.length || 0;
  const artists = result.sharedArtists?.length || 0;

  async function downloadCard() {
    if (downloading) return;

    setDownloading(true);
    setError("");

    try {
      /* Load our poster fonts */

      if (document.fonts) {
        await Promise.allSettled([
          document.fonts.load('100px "Anton"'),
          document.fonts.load('40px "Space Grotesk"'),
          document.fonts.load(
            'italic 40px "Instrument Serif"'
          ),
        ]);
      }

      const canvas = document.createElement("canvas");

      canvas.width = 1080;
      canvas.height = 1920;

      const ctx = canvas.getContext("2d");

      if (!ctx) {
        throw new Error("Could not create the share card.");
      }

      const black = "#121212";
      const cream = "#F3F0E7";
      const green = "#1ED760";

      /* BACKGROUND */

      ctx.fillStyle = black;
      ctx.fillRect(0, 0, 1080, 1920);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      /* BORDER */

      ctx.strokeStyle = cream;
      ctx.lineWidth = 2;
      ctx.strokeRect(55, 55, 970, 1810);

      /* BRAND */

      ctx.fillStyle = cream;
      ctx.font = '90px "Anton", sans-serif';

      ctx.fillText("MUSIC TWIN", 540, 180, 900);

      ctx.font = '27px "Space Grotesk", sans-serif';

      ctx.fillText(
        "YOUR SHARED SOUNDTRACK",
        540,
        275
      );

      /* DIVIDER */

      ctx.beginPath();
      ctx.moveTo(100, 335);
      ctx.lineTo(980, 335);
      ctx.stroke();

      /* NAMES */

      ctx.font = '52px "Space Grotesk", sans-serif';

      ctx.fillText(
        `${result.nameA} × ${result.nameB}`,
        540,
        440,
        880
      );

      /* MASSIVE SCORE */

      ctx.fillStyle = green;

      ctx.font = '330px "Anton", sans-serif';

      ctx.fillText(
        `${result.score}%`,
        540,
        740,
        870
      );

      /* COMPATIBILITY TITLE */

      ctx.fillStyle = cream;

      ctx.font = '68px "Anton", sans-serif';

      ctx.fillText(
        result.title.toUpperCase(),
        540,
        1010,
        880
      );

      /* DIVIDER */

      ctx.beginPath();
      ctx.moveTo(100, 1140);
      ctx.lineTo(980, 1140);
      ctx.stroke();

      /* SHARED SONGS */

      ctx.fillStyle = green;
      ctx.font = '115px "Anton", sans-serif';

      ctx.fillText(songs, 310, 1290);

      ctx.fillStyle = cream;

      ctx.font = '29px "Space Grotesk", sans-serif';

      ctx.fillText("SHARED SONGS", 310, 1400);

      /* SHARED ARTISTS */

      ctx.fillStyle = green;
      ctx.font = '115px "Anton", sans-serif';

      ctx.fillText(artists, 770, 1290);

      ctx.fillStyle = cream;
      ctx.font = '29px "Space Grotesk", sans-serif';

      ctx.fillText("SHARED ARTISTS", 770, 1400);

      /* CENTRE DIVIDER */

      ctx.beginPath();
      ctx.moveTo(540, 1180);
      ctx.lineTo(540, 1460);
      ctx.stroke();

      /* BOTTOM DIVIDER */

      ctx.beginPath();
      ctx.moveTo(100, 1510);
      ctx.lineTo(980, 1510);
      ctx.stroke();

      /* EDITORIAL QUOTE */

      ctx.fillStyle = cream;

      ctx.font = 'italic 62px "Instrument Serif", Georgia, serif';

      ctx.fillText(
        "Two tastes. One soundtrack.",
        540,
        1640,
        880
      );

      ctx.font = '25px "Space Grotesk", sans-serif';

      ctx.fillText(
        result.isDemo
          ? "SAMPLE PLAYLIST COMPARISON"
          : "PLAYLIST SIMILARITY",
        540,
        1770
      );

      /* EXPORT PNG */

      const blob = await new Promise(resolve =>
        canvas.toBlob(resolve, "image/png")
      );

      if (!blob) {
        throw new Error("Unable to export the image.");
      }

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.download = "music-twin-story.png";
      link.href = url;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 10000);

    } catch (err) {
      setError(
        err.message || "Unable to download your story."
      );
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="share-card">

      <div className="share-poster">

        <div className="share-brand">
          MUSIC TWIN
        </div>

        <p className="share-names">
          {result.nameA} × {result.nameB}
        </p>

        <div className="share-score">
          {result.score}%
        </div>

        <h2 className="share-title">
          {result.title}.
        </h2>

        <div className="share-stats">

          <div>
            <strong>{songs}</strong>
            <span>Shared songs</span>
          </div>

          <div>
            <strong>{artists}</strong>
            <span>Shared artists</span>
          </div>

        </div>

        <p className="share-signature">
          Two tastes. One soundtrack.
        </p>

        <p className="ws-small">
          {result.isDemo
            ? "Sample comparison"
            : "Playlist similarity"}
        </p>

      </div>

      <button
        className="wrapped-action"
        onClick={downloadCard}
        disabled={downloading}
        type="button"
      >
        <Download size={18} />

        {downloading
          ? "Creating your story..."
          : "Download your story"}
      </button>

      {error && (
        <p role="alert" className="ws-small">
          {error}
        </p>
      )}

    </div>
  );
}