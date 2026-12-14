const KEY = 'amaris:lastLocation';
const MAX_AGE_MS = 6 * 60 * 60 * 1000;

function saved() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (v && typeof v.lat === 'number' && typeof v.lng === 'number' && Date.now() - v.t < MAX_AGE_MS) return v;
  } catch { /* sin datos guardados */ }
  return null;
}

function remember(lat, lng) {
  try { localStorage.setItem(KEY, JSON.stringify({ lat, lng, t: Date.now() })); } catch { /* almacenamiento no disponible */ }
}


export function warmUpLocation() {
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(
    (p) => remember(p.coords.latitude, p.coords.longitude),
    () => {},
    { timeout: 10000, maximumAge: 300000 }
  );
}

export async function getAlertLocation() {
  if (navigator.geolocation) {
    try {
      const pos = await new Promise((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 8000, maximumAge: 120000 })
      );
      remember(pos.coords.latitude, pos.coords.longitude);
      return { lat: pos.coords.latitude, lng: pos.coords.longitude };
    } catch { /* se usa la última conocida */ }
  }
  const s = saved();
  return s ? { lat: s.lat, lng: s.lng } : { lat: null, lng: null };
}