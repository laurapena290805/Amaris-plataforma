import React from 'react';
import { prefersReducedMotion } from '../../utils/motion';
import { Icon } from '../../components/common/Icons';
import { LEY_SECCIONES } from '../../data/leyes';

const scrollToId = (id) => {
  const el = document.getElementById(id);
  if (!el) return;
  if (el.tagName === 'DETAILS') el.open = true;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
};

export const LeyDetail = ({ ley, onBack, onConsultar }) => (
  <div className="view-panel anim-in">
    <div className="view-topbar">
      <button className="back-btn" onClick={onBack}><Icon.Back /> Volver a Recursos</button>
      <div className="emergency-pills-row">
        <a href="tel:155" className="emerg-small"><Icon.Phone /> Línea 155</a>
        <a href="tel:123" className="emerg-small"><Icon.Phone /> Línea 123</a>
      </div>
    </div>

    <div className={`ley-hero-banner ley-${ley.color}`}>
      <div className="ley-hero-text">
        <span className="ley-code-badge">{ley.codigo} · {ley.año}</span>
        <h1>{ley.titulo}</h1>
        <p>{ley.resumen}</p>
      </div>
      <span className="ley-hero-emoji" aria-hidden="true">{ley.emoji}</span>
    </div>

    <nav className="ley-index" aria-label="En esta página">
      {LEY_SECCIONES.map(sec => (
        <button key={sec.id} onClick={() => scrollToId(`sec-${sec.id}`)}>{sec.titulo}</button>
      ))}
    </nav>

    <details className="ley-section" id="sec-derechos" open>
      <summary><span>Tus derechos</span><span className="ley-count">{ley.derechos.length}</span></summary>
      <div className="ley-section-body">
        <ul className="rights-list">
          {ley.derechos.map((d, i) => (
            <li key={i} className="rights-item"><span className="check-circle"><Icon.Check /></span><span>{d}</span></li>
          ))}
        </ul>
      </div>
    </details>

    <details className="ley-section" id="sec-medidas" open>
      <summary><span>Medidas disponibles</span><span className="ley-count">{ley.medidas.length}</span></summary>
      <div className="ley-section-body">
        <ul className="rights-list">
          {ley.medidas.map((m, i) => (
            <li key={i} className="rights-item"><span className="dot-marker" /><span>{m}</span></li>
          ))}
        </ul>
      </div>
    </details>

    <details className="ley-section" id="sec-donde" open>
      <summary><span>¿A dónde ir?</span><span className="ley-count">{ley.donde.length}</span></summary>
      <div className="ley-section-body">
        <div className="donde-grid">
          {ley.donde.map((d, i) => (
            <div key={i} className="donde-card">
              <p className="donde-ent">{d.entidad}</p>
              <p className="donde-desc">{d.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </details>

    <div className="ley-footer-row">
      <p className="ley-footer-text">¿Tienes dudas sobre esta ley en tu caso específico?</p>
      <button className="btn btn-primary" onClick={onConsultar}>Consultar con Lex <Icon.Arrow /></button>
    </div>
  </div>
);
