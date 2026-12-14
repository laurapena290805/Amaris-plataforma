import React from 'react';
import { prefersReducedMotion } from '../../utils/motion';
import { LEYES, TEMAS_LEGALES } from '../../data/leyes';
import { Icon } from '../../components/common/Icons';

const goToNorma = (id) => {
  const el = document.getElementById(`norma-${id}`);
  if (!el) return;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  if (el.focus) el.focus({ preventScroll: true });
};

export const RecursosView = ({ onSelectLey, onOpenLex }) => (
  <div className="view-panel anim-in">
    <div className="recursos-top-row">
      <div>
        <h1 className="page-title">Mis derechos</h1>
        <p className="view-subtitle">Conoce las leyes que te protegen. Elige una norma para ver tus derechos, las medidas disponibles y a dónde acudir.</p>
      </div>
      <button className="lex-access-btn" onClick={onOpenLex}>
        <span className="lex-access-av" aria-hidden="true">L</span>
        <div>
          <p className="lex-access-title">Consultar con Lex</p>
          <p className="lex-access-sub">Asistente jurídica</p>
        </div>
      </button>
    </div>

    <div className="legal-layout">
      <nav className="legal-index" aria-label="Navegar por tema">
        <h2>Por tema</h2>
        {TEMAS_LEGALES.map(t => (
          <button key={t.id} onClick={() => goToNorma(t.ids[0])}>
            <span>{t.label}</span>
            {t.ids.length > 1 && <small>{t.ids.length} normas</small>}
          </button>
        ))}
      </nav>

      <div className="legal-list">
        {LEYES.map(ley => (
          <article key={ley.id} id={`norma-${ley.id}`} tabIndex={-1} className={`ficha ley-${ley.color}`} aria-labelledby={`norma-t-${ley.id}`}>
            <div className="ficha-head">
              <span className="ficha-badge">{ley.codigo} · {ley.año}</span>
              <span className="ficha-emoji" aria-hidden="true">{ley.emoji}</span>
            </div>
            <h2 id={`norma-t-${ley.id}`}>{ley.titulo}</h2>
            <p className="ficha-resumen">{ley.resumen}</p>
            <ul className="ficha-meta" aria-label="Contenido de esta norma">
              <li>{ley.derechos.length} derechos</li>
              <li>{ley.medidas.length} medidas</li>
              <li>{ley.donde.length} lugares donde acudir</li>
            </ul>
            <button className="btn btn-soft" onClick={() => onSelectLey(ley.id)}>
              Ver mis derechos <span className="sr-only">en {ley.codigo}</span><Icon.Arrow />
            </button>
          </article>
        ))}
      </div>
    </div>

    <div className="legal-disclaimer">
      <Icon.Shield />
      <p>Esta información es orientativa. Para asesoría personalizada usa el chat con <strong>Lex</strong> o llama a la <strong>Línea 155</strong> (gratuita, 24 horas).</p>
    </div>
  </div>
);
