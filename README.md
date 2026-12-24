# Music Twin

**Different playlists. Shared feelings.**

Music Twin is an independent music taste comparison app that turns two playlists into a personalized compatibility score, an interactive music story, and detailed analytics.

[Try Music Twin live](https://music-twin-psi.vercel.app/)

## Features

- Compare two Spotify playlist links with an authorized account.
- Explore a ten-slide animated Wrapped experience and downloadable PNG share card.
- Discover shared songs, shared artists, artist frequency comparisons, and cross-playlist recommendations.
- Try a sample comparison with fictional playlist data.
- Responsive desktop and mobile layouts.
- Spotify OAuth with PKCE and playlist import integration for authorized development use, subject to Spotify's permissions and developer policies.

## How it works

Connect an authorized Spotify account, enter two playlist links and compare them, or choose the sample demo without logging in. Spotify access remains subject to the application's authorization and developer policies.

| Component | Metric | Weight |
| --- | --- | --- |
| Shared songs | Dice similarity | 30% |
| Shared artists | Dice similarity | 25% |
| Artist preference | Cosine similarity of artist frequencies | 30% |
| Top artists | Dice similarity of top-ten artist sets | 15% |

The overall score is a weighted playlist similarity measure, not a prediction of relationship compatibility. Song matching uses track IDs when available and normalized name/artist information as a fallback.

## Tech stack

- React and Vite
- JavaScript
- CSS and Framer Motion
- Lucide icons
- Canvas API for share-card export
- Spotify Web API and OAuth PKCE (development integration)
- GitHub and Vercel

## Run locally

```bash
git clone https://github.com/zoyeahhh27/Music-Twin.git
cd Music-Twin
npm ci
npm run dev -- --host 127.0.0.1
```

The sample demo requires no Spotify credentials.

For local authorized Spotify testing, configure an appropriate Spotify application, its registered loopback callback and the client environment variables. Do not commit secrets or access tokens. The sample demo remains available when Spotify is disabled or inaccessible. The optional Spotify production feature must only be enabled when access and permitted use have been clarified.

## Production build

```bash
npm run build
npm run preview
```

The included Vercel SPA rewrite supports direct navigation to the app's routes.

## Privacy and scope

Playlist similarity calculations run in the browser. Comparison results are stored in session storage rather than a server database. The sample demo uses fictional data. The public deployment does not include the local background audio file.

Music Twin is not affiliated with or endorsed by Spotify.

---

Built by [Zoya Azfareen](https://github.com/zoyeahhh27).
