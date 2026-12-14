import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  TULUA_CENTER, NATIONAL_LINES, HELP_CENTERS, CITY_LABEL,
} from './helpCenters';
import {
  KIND_LABEL, KIND_CATEGORY, KIND_EMOJI, mapsSearchUrl, mapsDirectionsUrl,
  distanceKm, formatDistance, fetchNearby,
} from './mapUtils';

const FILTERS = [
  { id: 'todos',       label: 'Todos' },
  { id: 'seguridad',   label: 'Seguridad y denuncia' },
  { id: 'salud',       label: 'Salud' },
  { id: 'orientacion', label: 'Orientación' },
];
const CURATED_TO_FILTER = { proteccion: 'seguridad', denuncia: 'seguridad', salud: 'salud', orientacion: 'orientacion' };
const CATEGORY_LABEL = { proteccion: 'Protección', denuncia: 'Denuncia', salud: 'Salud', orientacion: 'Orientación' };

const S = {
  page: { display: 'flex', flexDirection: 'column', gap: 18 },
  h1: { fontSize: 26, fontWeight: 700, color: 'var(--text-1)', margin: 0 },
  lead: { fontSize: 15, color: 'var(--text-2)', lineHeight: 1.6, maxWidth: 620 },
  lines: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 },
  line: {
    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', textDecoration: 'none',
    background: '#fff', border: '1px solid var(--border)', borderRadius: 14, color: 'var(--text-1)',
  },
  lineNum: { fontSize: 22, fontWeight: 800, color: 'var(--rose)', minWidth: 52 },
  lineName: { fontSize: 13.5, fontWeight: 700 },
  lineNote: { fontSize: 12, color: 'var(--text-2)', lineHeight: 1.35 },
  bar: { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' },
  chip: (on) => ({
    padding: '8px 14px', borderRadius: 999, fontSize: 13, cursor: 'pointer', fontWeight: 600,
    border: `1px solid ${on ? 'var(--purple)' : 'var(--border)'}`,
    background: on ? 'var(--purple)' : '#fff', color: on ? '#fff' : 'var(--text-2)',
  }),
  nearBtn: {
    padding: '8px 16px', borderRadius: 999, fontSize: 13, cursor: 'pointer', fontWeight: 700,
    border: 'none', background: 'var(--teal)', color: '#fff', marginLeft: 'auto',
  },
  mapBox: { height: 380, borderRadius: 16, overflow: 'hidden', border: '1px solid var(--border)', boxShadow: 'var(--shadow)', background: 'var(--surface-3)' },
  status: { fontSize: 12.5, color: 'var(--text-2)' },
  h2: { fontSize: 17, fontWeight: 700, color: 'var(--text-1)', margin: '4px 0 0' },
  cards: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 },
  card: { display: 'flex', flexDirection: 'column', gap: 6, padding: 14, background: '#fff', border: '1px solid var(--border)', borderRadius: 14, boxShadow: 'var(--shadow)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' },
  cardName: { fontSize: 15, fontWeight: 700, color: 'var(--text-1)', lineHeight: 1.35 },
  tag: { fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 999, background: 'var(--purple-light)', color: 'var(--purple)', whiteSpace: 'nowrap' },
  text: { fontSize: 13.5, color: 'var(--text-2)', lineHeight: 1.5 },
  actions: { display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 },
  act: { padding: '7px 13px', borderRadius: 999, fontSize: 13, fontWeight: 600, textDecoration: 'none', border: '1px solid var(--purple)', color: 'var(--purple)', background: '#fff', cursor: 'pointer' },
  actPrimary: { padding: '7px 13px', borderRadius: 999, fontSize: 13, fontWeight: 600, textDecoration: 'none', border: '1px solid var(--purple)', color: '#fff', background: 'var(--purple)', cursor: 'pointer' },
  note: { fontSize: 12.5, color: 'var(--text-3)', lineHeight: 1.5 },
  warn: { padding: '10px 14px', borderRadius: 12, background: 'var(--amber-light)', color: '#6b3d05', fontSize: 13, lineHeight: 1.5 },
};

const icon = (emoji, color) => L.divIcon({
  className: '',
  html: `<div style="width:34px;height:34px;border-radius:50%;background:${color};display:flex;align-items:center;justify-content:center;font-size:17px;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35)">${emoji}</div>`,
  iconSize: [34, 34], iconAnchor: [17, 17], popupAnchor: [0, -16],
});
const userIcon = () => L.divIcon({
  className: '',
  html: '<div style="width:18px;height:18px;border-radius:50%;background:#2f6fe0;border:3px solid #fff;box-shadow:0 0 0 3px rgba(47,111,224,.35),0 2px 6px rgba(0,0,0,.4)"></div>',
  iconSize: [18, 18], iconAnchor: [9, 9],
});
const KIND_COLOR = { police: '#2f6fe0', hospital: '#e0426f', clinic: '#12917f' };

function popupContent(place) {
  const box = document.createElement('div');
  const b = document.createElement('strong'); b.textContent = place.name; box.appendChild(b);
  box.appendChild(document.createElement('br'));
  const kind = document.createElement('span'); kind.textContent = KIND_LABEL[place.kind] || ''; box.appendChild(kind);
  box.appendChild(document.createElement('br'));
  const a = document.createElement('a');
  a.href = mapsDirectionsUrl(place.lat, place.lng); a.target = '_blank'; a.rel = 'noopener noreferrer';
  a.textContent = 'Cómo llegar'; box.appendChild(a);
  return box;
}

export default function HelpMap() {
  const mapEl = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const userLayerRef = useRef(null);

  const [filter, setFilter] = useState('todos');
  const [osm, setOsm] = useState([]);
  const [osmState, setOsmState] = useState('loading');  
  const [user, setUser] = useState(null);             
  const [geoMsg, setGeoMsg] = useState('');

  useEffect(() => {
    const map = L.map(mapEl.current, { scrollWheelZoom: false }).setView(TULUA_CENTER, 13);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '© Colaboradores de OpenStreetMap',
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    userLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchNearby(TULUA_CENTER[0], TULUA_CENTER[1], 6000, ctrl.signal)
      .then((places) => { setOsm(places); setOsmState('ok'); })
      .catch((e) => { if (e.name !== 'AbortError') setOsmState('error'); });
    return () => ctrl.abort();
  }, []);

  const origin = user || TULUA_CENTER;
  const matchesFilter = (cat) => filter === 'todos' || cat === filter;

  const osmShown = useMemo(() =>
    osm.filter((p) => matchesFilter(KIND_CATEGORY[p.kind]))
       .map((p) => ({ ...p, km: distanceKm(origin, [p.lat, p.lng]) }))
       .sort((a, b) => a.km - b.km),
  [osm, filter, user]);

  const curatedShown = HELP_CENTERS.filter((c) => matchesFilter(CURATED_TO_FILTER[c.category]));

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.clearLayers();
    osmShown.forEach((p) => {
      L.marker([p.lat, p.lng], { icon: icon(KIND_EMOJI[p.kind], KIND_COLOR[p.kind]), title: p.name })
        .bindPopup(popupContent(p)).addTo(layer);
    });
    curatedShown.filter((c) => typeof c.lat === 'number' && typeof c.lng === 'number').forEach((c) => {
      L.marker([c.lat, c.lng], { icon: icon('💜', '#7a3fd1'), title: c.name })
        .bindPopup(popupContent({ name: c.name, kind: '', lat: c.lat, lng: c.lng })).addTo(layer);
    });
  }, [osmShown, curatedShown]); 

  const locate = () => {
    if (!navigator.geolocation) { setGeoMsg('Tu navegador no permite obtener la ubicación.'); return; }
    setGeoMsg('Buscando tu ubicación…');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const here = [pos.coords.latitude, pos.coords.longitude];
        setUser(here);
        setGeoMsg('');
        try {
          if (mapRef.current) {
            mapRef.current.setView(here, 14);
            userLayerRef.current.clearLayers();
            L.marker(here, { icon: userIcon(), title: 'Estás aquí', keyboard: false })
              .bindPopup('Estás aquí').addTo(userLayerRef.current);
          }
        } catch { /* el mapa no pudo dibujar; la lista sigue funcionando */ }
        setOsmState('loading');
        try { setOsm(await fetchNearby(here[0], here[1], 5000)); setOsmState('ok'); }
        catch { setOsmState('error'); }
      },
      () => setGeoMsg('No pudimos obtener tu ubicación. Puedes seguir usando el mapa de Tuluá.'),
      { timeout: 8000 },
    );
  };

  return (
    <div className="view-panel anim-in" style={S.page}>
      <div>
        <h1 style={S.h1}>Centros de ayuda</h1>
        <p style={S.lead}>
          Lugares y líneas donde puedes pedir orientación, protección o atención en {CITY_LABEL}.
          Tú decides a cuál acudir y cuándo.
        </p>
      </div>

      <div style={S.warn}>
        Si estás en peligro ahora, llama al <strong>123</strong> o usa el botón SOS.
        Los datos de abajo pueden cambiar: <strong>confirma por teléfono antes de ir</strong>.
      </div>

      <div style={S.lines}>
        {NATIONAL_LINES.map((l) => (
          <a key={l.number} href={`tel:${l.number}`} style={S.line} aria-label={`Llamar a ${l.name}, línea ${l.number}`}>
            <span style={S.lineNum}>{l.number}</span>
            <span>
              <span style={S.lineName}>{l.name}</span><br />
              <span style={S.lineNote}>{l.note}</span>
            </span>
          </a>
        ))}
      </div>

      <div style={S.bar}>
        {FILTERS.map((f) => (
          <button key={f.id} style={S.chip(filter === f.id)} onClick={() => setFilter(f.id)} aria-pressed={filter === f.id}>
            {f.label}
          </button>
        ))}
        <button style={S.nearBtn} onClick={locate}>📍 Cerca de mí</button>
      </div>
      <div style={S.status} role="status" aria-live="polite">
        {geoMsg}
        {!geoMsg && osmState === 'loading' && 'Cargando lugares en el mapa…'}
        {!geoMsg && osmState === 'error' && 'No pudimos cargar los lugares del mapa ahora. La lista de abajo sigue disponible.'}
      </div>

      <div ref={mapEl} style={S.mapBox} aria-label="Mapa de centros de ayuda" />
      <div style={S.note}>
        Mapa © OpenStreetMap. Al tocar “Cerca de mí”, tu ubicación se usa solo para buscar lugares
        cercanos (se envía al servicio gratuito Overpass de OpenStreetMap) y no la guardamos.
      </div>

      <h2 style={S.h2}>Centros verificados en Tuluá</h2>
      <div style={S.cards}>
        {curatedShown.length === 0 && <div style={S.text}>No hay centros en esta categoría.</div>}
        {curatedShown.map((c) => (
          <div key={c.id} style={S.card}>
            <div style={S.cardTop}>
              <span style={S.cardName}>{c.name}</span>
              <span style={S.tag}>{CATEGORY_LABEL[c.category]}</span>
            </div>
            {c.address && <div style={S.text}>📍 {c.address}</div>}
            <div style={S.text}>{c.description}</div>
            <div style={S.actions}>
              {c.phone && <a style={S.actPrimary} href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}>📞 {c.phone}</a>}
              {c.address && (
                <a style={S.act} href={mapsSearchUrl(c.name, c.address)} target="_blank" rel="noopener noreferrer">Cómo llegar</a>
              )}
              {c.web && <a style={S.act} href={c.web} target="_blank" rel="noopener noreferrer">Sitio web</a>}
              {c.email && <a style={S.act} href={`mailto:${c.email}`}>Escribir</a>}
            </div>
          </div>
        ))}
      </div>

      {osmShown.length > 0 && (
        <>
          <h2 style={S.h2}>{user ? 'Lo más cercano a ti' : 'En el mapa de Tuluá'}</h2>
          <div style={S.cards}>
            {osmShown.slice(0, 8).map((p) => (
              <div key={p.id} style={S.card}>
                <div style={S.cardTop}>
                  <span style={S.cardName}>{KIND_EMOJI[p.kind]} {p.name}</span>
                  <span style={S.tag}>{formatDistance(p.km)}</span>
                </div>
                <div style={S.text}>{KIND_LABEL[p.kind]}</div>
                <div style={S.actions}>
                  {p.phone && <a style={S.actPrimary} href={`tel:${p.phone.replace(/[^\d+]/g, '')}`}>📞 {p.phone}</a>}
                  <a style={S.act} href={mapsDirectionsUrl(p.lat, p.lng)} target="_blank" rel="noopener noreferrer">Cómo llegar</a>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}