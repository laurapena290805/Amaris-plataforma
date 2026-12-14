export const KIND_LABEL = { police: 'Policía', hospital: 'Hospital', clinic: 'Clínica o centro de salud' };
export const KIND_CATEGORY = { police: 'seguridad', hospital: 'salud', clinic: 'salud' };
export const KIND_EMOJI = { police: '🚓', hospital: '🏥', clinic: '⚕️' };

export const mapsSearchUrl = (name, address, city = 'Tuluá, Valle del Cauca') =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([name, address, city].filter(Boolean).join(', '))}`;

export const mapsDirectionsUrl = (lat, lng) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export function distanceKm(a, b) {
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

export function formatDistance(km) {
  if (km < 1) return `${Math.max(10, Math.round(km * 100) * 10)} m`;   // al múltiplo de 10 m más cercano
  return `${km.toFixed(1).replace('.', ',')} km`;
}

export function buildOverpassQuery(lat, lng, radius = 5000) {
  const around = `(around:${Math.round(radius)},${lat},${lng})`;
  return `[out:json][timeout:20];(` +
    `nwr["amenity"="police"]${around};` +
    `nwr["amenity"="hospital"]${around};` +
    `nwr["amenity"="clinic"]${around};` +
    `);out center 80;`;
}

const PHONE_OK = /^[+\d\s()-]{6,20}$/;

export function parseOverpass(json) {
  const out = [];
  const seen = new Set();
  for (const el of (json && json.elements) || []) {
    const tags = el.tags || {};
    const kind = tags.amenity;
    if (!KIND_LABEL[kind] || !tags.name) continue;
    const lat = el.lat ?? (el.center && el.center.lat);
    const lng = el.lon ?? (el.center && el.center.lon);
    if (typeof lat !== 'number' || typeof lng !== 'number') continue;
    const id = `${el.type}/${el.id}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const rawPhone = tags.phone || tags['contact:phone'] || '';
    out.push({
      id, name: String(tags.name).slice(0, 120), kind, lat, lng,
      phone: PHONE_OK.test(rawPhone) ? rawPhone : null,
    });
  }
  return out;
}

export async function fetchNearby(lat, lng, radius = 5000, signal) {
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'data=' + encodeURIComponent(buildOverpassQuery(lat, lng, radius)),
    signal,
  });
  if (!res.ok) throw new Error('overpass ' + res.status);
  return parseOverpass(await res.json());
}