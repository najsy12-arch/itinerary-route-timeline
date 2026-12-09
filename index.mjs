const RAD = Math.PI / 180;
const EARTH_RADIUS_KM = 6371;
const wrap = (x) => ((x + 180) % 360 + 360) % 360 - 180;

function coordinate(value) {
  const { lat, lng } = value ?? {};
  if (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lng) || Math.abs(lng) > 180) {
    throw new RangeError("Expected latitude in [-90, 90] and longitude in [-180, 180].");
  }
  return { lat, lng };
}

function distance(a, b) {
  const h = Math.sin((b.lat - a.lat) * RAD / 2) ** 2 +
    Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.sin(wrap(b.lng - a.lng) * RAD / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(Math.min(1, Math.max(0, h))));
}

export function distanceKm(a, b) {
  return distance(coordinate(a), coordinate(b));
}

export function buildRoute(stops, { longLegKm = 260 } = {}) {
  if (!Array.isArray(stops) || stops.length === 0) throw new RangeError("Provide at least one stop.");
  if (!Number.isFinite(longLegKm) || longLegKm < 0) throw new RangeError("longLegKm must be finite and non-negative.");
  const coordinates = stops.map(coordinate);
  const legs = [];
  let totalKm = 0;
  for (let i = 1; i < coordinates.length; i++) {
    const from = coordinates[i - 1], to = coordinates[i];
    const km = distance(from, to);
    const startKm = totalKm;
    totalKm += km;
    legs.push({ from, to, km, startKm, endKm: totalKm, kind: km > longLegKm ? "long" : "short" });
  }
  return { start: coordinates[0], end: coordinates.at(-1), legs, totalKm };
}

export function sampleRoute(route, distanceAlongKm) {
  if (!Number.isFinite(distanceAlongKm)) throw new RangeError("Distance must be finite.");
  const { start, end, legs, totalKm } = route;
  if (distanceAlongKm <= 0 || totalKm === 0) return { ...start };
  if (distanceAlongKm >= totalKm) return { ...end };
  let low = 0, high = legs.length - 1;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (legs[middle].endKm < distanceAlongKm) low = middle + 1;
    else high = middle;
  }
  const { from, to, km, startKm } = legs[low];
  const fraction = km ? (distanceAlongKm - startKm) / km : 0;
  return {
    lat: from.lat + (to.lat - from.lat) * fraction,
    lng: wrap(from.lng + wrap(to.lng - from.lng) * fraction),
  };
}
