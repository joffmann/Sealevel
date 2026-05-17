// Waypoints tracing the Swedish coastline:
// north east coast → southern tip → north west coast
const WAYPOINTS = [
  [65.83, 24.13], // Haparanda
  [65.31, 21.48], // Luleå
  [64.75, 21.16], // Skellefteå
  [63.83, 20.27], // Umeå
  [62.64, 17.94], // Härnösand
  [62.39, 17.31], // Sundsvall
  [61.74, 17.10], // Söderhamn
  [60.67, 17.14], // Gävle
  [60.13, 18.66], // Norrtälje
  [59.86, 19.07], // Kapellskär
  [59.33, 18.06], // Stockholm
  [58.91, 17.99], // Nynäshamn
  [58.75, 17.01], // Nyköping
  [58.59, 16.19], // Norrköping
  [57.76, 16.63], // Oskarshamn
  [57.66, 16.84], // Kalmar strait
  [56.66, 16.36], // Karlskrona
  [56.03, 14.80], // Kristianstad coast
  [55.93, 14.30], // Åhus
  [55.60, 14.00], // Simrishamn
  [55.38, 13.82], // Ystad
  [55.36, 13.15], // Trelleborg (southern tip)
  [55.42, 12.96], // Malmö
  [55.62, 12.69], // Helsingborg
  [56.04, 12.52], // Ängelholm
  [56.67, 12.86], // Halmstad
  [57.11, 12.25], // Varberg
  [57.72, 11.97], // Gothenburg
  [58.25, 11.46], // Lysekil
  [58.62, 11.16], // Fjällbacka
  [58.94, 11.08], // Strömstad
];

function dist2d([lat1, lon1], [lat2, lon2]) {
  const dlat = lat2 - lat1;
  const dlon = (lon2 - lon1) * Math.cos((((lat1 + lat2) / 2) * Math.PI) / 180);
  return Math.sqrt(dlat * dlat + dlon * dlon);
}

function projectOnSegment(point, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return { t: 0, proj: a };
  const t = Math.max(
    0,
    Math.min(1, ((point[0] - a[0]) * dx + (point[1] - a[1]) * dy) / len2)
  );
  return { t, proj: [a[0] + t * dx, a[1] + t * dy] };
}

export function coastlineIndex(lat, lon) {
  let bestDist = Infinity;
  let bestPathDist = 0;
  let cumDist = 0;

  for (let i = 0; i < WAYPOINTS.length - 1; i++) {
    const a = WAYPOINTS[i];
    const b = WAYPOINTS[i + 1];
    const segLen = dist2d(a, b);
    const { t, proj } = projectOnSegment([lat, lon], a, b);
    const d = dist2d([lat, lon], proj);

    if (d < bestDist) {
      bestDist = d;
      bestPathDist = cumDist + t * segLen;
    }
    cumDist += segLen;
  }

  return bestPathDist;
}
