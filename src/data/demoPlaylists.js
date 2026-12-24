function createTrack(id, name, artist, artistId) {
  return {
    id,
    name,
    artist,
    artists: [artist],
    artistIds: [artistId],
    album: "Demo Collection",
    image: "",
    spotifyUrl: "",
    duration: 200000,
  };
}

const tracksA = [
  createTrack("d1", "Midnight Drive", "Neon Theory", "a1"),
  createTrack("d2", "Golden Skies", "Lunar Echo", "a2"),
  createTrack("d3", "Afterglow", "Neon Theory", "a1"),
  createTrack("d4", "Lost in June", "Velvet Radio", "a3"),
  createTrack("d5", "City Lights", "Lunar Echo", "a2"),
  createTrack("d6", "Slow Sundays", "Paper Moon", "a4"),
  createTrack("d7", "Daydream Avenue", "Velvet Radio", "a3"),
  createTrack("d8", "Ocean Air", "Paper Moon", "a4"),
];

const tracksB = [
  tracksA[0],
  tracksA[1],
  tracksA[3],
  tracksA[4],

  createTrack("d9", "Blue Horizon", "Neon Theory", "a1"),
  createTrack("d10", "Parallel Lines", "Lunar Echo", "a2"),
  createTrack("d11", "Night Conversations", "Indigo Club", "a5"),
  createTrack("d12", "Summer Signals", "Indigo Club", "a5"),
];

export const demoPlaylists = {
  personA: {
    id: "demo-a",
    name: "Alex",
    totalTracks: tracksA.length,
    tracks: tracksA,
  },

  personB: {
    id: "demo-b",
    name: "Jordan",
    totalTracks: tracksB.length,
    tracks: tracksB,
  },
};