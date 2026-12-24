function normalize(value) {
  return String(value || "")
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function parseManualPlaylist(text) {
  const lines = text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  if (!lines.length) {
    throw new Error("Please enter at least one song.");
  }

  const tracks = lines.map((line, index) => {
    const match = line.match(
      /^(.+?)\s+(?:—|–|-)\s+(.+)$|^(.+?)\s*\|\s*(.+)$/
    );

    if (!match) {
      throw new Error(
        `Line ${index + 1}: Use the format Song — Artist.`
      );
    }

    const name = (match[1] || match[3]).trim();
    const artist = (match[2] || match[4]).trim();

    if (!name || !artist) {
      throw new Error(
        `Line ${index + 1}: Enter a song and artist.`
      );
    }

    return {
      id: JSON.stringify([
        normalize(name),
        normalize(artist),
      ]),
      name,
      artist,
      artists: [artist],
      artistIds: [normalize(artist)],
      album: "",
      image: "",
      spotifyUrl: "",
      duration: null,
    };
  });

  const uniqueTracks = [
    ...new Map(
      tracks.map(track => [track.id, track])
    ).values(),
  ];

  return {
    totalTracks: uniqueTracks.length,
    tracks: uniqueTracks,
  };
}
