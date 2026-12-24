
function normalize(value) {
  return String(value || "").toLowerCase().trim();
}

function songKey(track) {
  return track.id ||
    normalize(`${track.name}-${track.artist}`);
}

function getArtists(track) {
  return [...new Set(
    (track.artists?.length
      ? track.artists
      : [track.artist]
    ).map(normalize).filter(Boolean)
  )];
}

function diceSimilarity(a, b) {
  const setA = new Set(a.filter(Boolean));
  const setB = new Set(b.filter(Boolean));

  const shared = [...setA].filter(
    item => setB.has(item)
  ).length;

  const total = setA.size + setB.size;

  return total ? (2 * shared / total) * 100 : 0;
}

function artistFrequency(tracks) {
  const frequency = Object.create(null);

  tracks.forEach(track => {
    getArtists(track).forEach(artist => {
      frequency[artist] =
        (frequency[artist] || 0) + 1;
    });
  });

  return frequency;
}

function cosineSimilarity(a, b) {
  const keys = new Set([
    ...Object.keys(a),
    ...Object.keys(b)
  ]);

  let dot = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  keys.forEach(key => {
    const x = a[key] || 0;
    const y = b[key] || 0;

    dot += x * y;
    magnitudeA += x * x;
    magnitudeB += y * y;
  });

  if (!magnitudeA || !magnitudeB) return 0;

  return (
    dot /
    (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB))
  ) * 100;
}

function topArtists(frequency, limit = 10) {
  return Object.entries(frequency)
    .sort((a, b) =>
      b[1] - a[1] || a[0].localeCompare(b[0])
    )
    .slice(0, limit)
    .map(([name, count]) => ({ name, count }));
}

function uniqueTracks(tracks) {
  return [...new Map(
    tracks.map(track => [songKey(track), track])
  ).values()];
}

function recommendations(source, target, frequency) {
  const existing = new Set(target.map(songKey));

  const rank = track => getArtists(track)
    .reduce(
      (sum, artist) => sum + (frequency[artist] || 0),
      0
    );

  return uniqueTracks(source)
    .filter(track => !existing.has(songKey(track)))
    .filter(track => rank(track) > 0)
    .sort((a, b) => rank(b) - rank(a))
    .slice(0, 5);
}

export function calculateCompatibility(personA, personB) {
  const tracksA = personA.tracks || [];
  const tracksB = personB.tracks || [];

  if (!tracksA.length || !tracksB.length) {
    throw new Error("Both playlists must contain songs.");
  }

  const songsA = tracksA.map(songKey);
  const songsB = tracksB.map(songKey);

  const artistsA = tracksA.flatMap(getArtists);
  const artistsB = tracksB.flatMap(getArtists);

  const frequencyA = artistFrequency(tracksA);
  const frequencyB = artistFrequency(tracksB);

  const topArtistsA = topArtists(frequencyA);
  const topArtistsB = topArtists(frequencyB);

  const songScore = diceSimilarity(songsA, songsB);

  const artistScore = diceSimilarity(
    artistsA,
    artistsB
  );

  const distributionScore = cosineSimilarity(
    frequencyA,
    frequencyB
  );

  const topArtistScore = diceSimilarity(
    topArtistsA.map(a => a.name),
    topArtistsB.map(a => a.name)
  );

  const score = Math.min(100, Math.round(
    songScore * 0.30 +
    artistScore * 0.25 +
    distributionScore * 0.30 +
    topArtistScore * 0.15
  ));

  const songSetB = new Set(songsB);
  const artistSetB = new Set(artistsB);

  const sharedSongs = uniqueTracks(
    tracksA.filter(track =>
      songSetB.has(songKey(track))
    )
  );

  const sharedArtists = [...new Set(artistsA)]
    .filter(artist => artistSetB.has(artist));

  let title;
  let description;

  if (score >= 85) {
    title = "Musical Soulmates";
    description =
      "Different people, almost the same soundtrack.";
  } else if (score >= 70) {
    title = "Same Frequency";
    description =
      "Your musical worlds are beautifully in sync.";
  } else if (score >= 50) {
    title = "In Sync";
    description =
      "Two unique tastes with a familiar rhythm.";
  } else if (score >= 30) {
    title = "Opposites Attract";
    description =
      "Different worlds with a shared soundtrack.";
  } else {
    title = "Different Music Universes";
    description =
      "A whole new musical world to discover.";
  }

  return {
    score,
    title,
    description,

    songScore: Math.round(songScore),
    artistScore: Math.round(artistScore),
    distributionScore: Math.round(distributionScore),
    topArtistScore: Math.round(topArtistScore),

    totalTracksA: tracksA.length,
    totalTracksB: tracksB.length,

    sharedSongs,
    sharedArtists,
    topArtistsA,
    topArtistsB,

    recommendationsForA: recommendations(
      tracksB, tracksA, frequencyA
    ),

    recommendationsForB: recommendations(
      tracksA, tracksB, frequencyB
    ),

    modelVersion: 2
  };
}
