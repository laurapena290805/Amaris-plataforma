import React, { useEffect, useState } from 'react';
import { NEWS_URL } from '../../config';

const fmtLong = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('es-CO', { day: 'numeric', month: 'long' });
};
const fmtShort = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
};

const NewTab = () => <span className="sr-only"> (se abre en una pestaña nueva)</span>;
const linkProps = { target: '_blank', rel: 'noopener noreferrer' };

// Presentación pura (se puede probar y previsualizar sin red).
export function NewsEditorial({ items }) {
  const [lead, ...rest] = items;
  if (!lead) return null;
  const side = rest.slice(0, 2);
  const list = rest.slice(2);

  return (
    <div className="news-grid">
      <a className="news-lead" href={lead.link} {...linkProps}>
        <span className="news-kicker">Destacada</span>
        <h3>{lead.title}</h3>
        <span className="news-meta">
          <span>{lead.source}</span>
          <span aria-hidden="true">·</span>
          <span>{fmtLong(lead.published)}</span>
        </span>
        <span className="news-read">Leer en {lead.source || 'el sitio del medio'} →</span>
        <NewTab />
      </a>

      {side.length > 0 && (
        <div className="news-side">
          {side.map((n) => (
            <a key={n.link} className="news-side-item" href={n.link} {...linkProps}>
              <h3>{n.title}</h3>
              <span className="news-meta">
                <span>{n.source}</span>
                <span aria-hidden="true">·</span>
                <span>{fmtShort(n.published)}</span>
              </span>
              <NewTab />
            </a>
          ))}
        </div>
      )}

      {list.length > 0 && (
        <div className="news-list">
          {list.map((n) => (
            <a key={n.link} className="news-row" href={n.link} {...linkProps}>
              <time className="news-date" dateTime={n.published}>{fmtShort(n.published)}</time>
              <span className="news-row-title">{n.title}</span>
              <span className="news-row-src">{n.source}</span>
              <NewTab />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PositiveNews() {
  const [state, setState] = useState({ loading: true, items: [], error: false });

  const load = async () => {
    setState((s) => ({ ...s, loading: true, error: false }));
    try {
      const res = await fetch(`${NEWS_URL}/news/positive`);
      if (!res.ok) throw new Error('http');
      const data = await res.json();
      const items = (data.items || []).filter((i) => typeof i.link === 'string' && i.link.startsWith('https://'));
      setState({ loading: false, items, error: items.length === 0 && !!data.error });
    } catch {
      setState({ loading: false, items: [], error: true });
    }
  };

  useEffect(() => { load(); }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="news" aria-labelledby="pos-news-title">
      <div className="news-head">
        <h2 id="pos-news-title">Historias que inspiran</h2>
        <span className="news-sub">Logros y buenas noticias sobre mujeres</span>
      </div>

      {state.loading && <p className="news-note" role="status">Buscando buenas noticias…</p>}

      {!state.loading && state.error && (
        <div className="news-state">
          <p className="news-note">Ahora mismo no pudimos cargar las noticias.</p>
          <button className="btn btn-soft" onClick={load}>Intentar de nuevo</button>
        </div>
      )}

      {!state.loading && !state.error && state.items.length === 0 && (
        <p className="news-note">Hoy no encontramos historias nuevas. Vuelve más tarde.</p>
      )}

      <NewsEditorial items={state.items} />

      {state.items.length > 0 && (
        <p className="news-note">Los enlaces abren en una pestaña nueva, en el sitio de cada medio.</p>
      )}
    </section>
  );
}
