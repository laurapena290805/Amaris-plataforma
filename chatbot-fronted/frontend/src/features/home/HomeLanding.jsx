import React from 'react';
import { TreeOfLife, NodeIcon, FaceIcon, Sprig, NODE_POS } from './Ilustrations';

export const FEELINGS = [
  { key: 'triste',    label: 'Triste',     mood: 'triste',    hair: 2 },
  { key: 'miedo',     label: 'Con miedo',  mood: 'miedo',     hair: 3 },
  { key: 'enojo',     label: 'Enojada',    mood: 'enojo',     hair: 1 },
  { key: 'confusion', label: 'Confundida', mood: 'confusion', hair: 4 },
  { key: 'calma',     label: 'Tranquila',  mood: 'calma',     hair: 2 },
];

export default function HomeLanding({ onGoChat, onGoLegal, onGoMap, onFeel, onRelax }) {
  const nodes = [
    { id: 'apoyo',       label: 'Apoyo',       icon: 'apoyo',       onClick: onGoChat,  hint: 'Hablar con Amaris' },
    { id: 'orientacion', label: 'Orientación', icon: 'orientacion', onClick: onGoMap,   hint: 'Centros de ayuda' },
    { id: 'recursos',    label: 'Recursos',    icon: 'recursos',    onClick: onGoLegal, hint: 'Mis derechos' },
  ];

  return (
    <>
      {/* 1 · Saludo + árbol */}
      <section className="hl-hero" aria-labelledby="hl-title">
        <div className="hl-hero-text">
          <div className="hl-eyebrow">Amaris · tu espacio seguro</div>
          <h1 id="hl-title">
            Tu bienestar importa
            <span>Encuentra paz y comunidad.</span>
          </h1>
          <p>
            Un lugar para ser escuchada, informarte y encontrar ayuda cerca de ti.
            Tú eliges por dónde empezar y a qué ritmo.
          </p>
          <div className="hl-actions">
            <button className="btn btn-primary" onClick={onGoChat}>Hablar con Amaris</button>
            <button className="btn btn-soft" onClick={onGoLegal}>Ver mis derechos</button>
          </div>
        </div>

        <div className="hl-tree" aria-label="Accesos principales">
          <div className="hl-tree-ratio" />
          <TreeOfLife />
          {nodes.map((n) => (
            <button
              key={n.id}
              className="hl-node"
              style={{ left: `${NODE_POS[n.id].x}%`, top: `${NODE_POS[n.id].y}%` }}
              onClick={n.onClick}
              aria-label={`${n.label}: ${n.hint}`}
            >
              <NodeIcon name={n.icon} />
              <span>{n.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 2 · ¿Cómo te sientes hoy? */}
      <section className="hl-feel" aria-labelledby="hl-feel-title">
        <div className="hl-sprig"><Sprig /></div>
        <div className="hl-feel-head">
          <h2 id="hl-feel-title">¿Cómo te sientes hoy?</h2>
          <p>No hace falta explicarlo con palabras. Elige la que más se parezca y empezamos desde ahí.</p>
        </div>
        <div className="hl-feel-row" role="group" aria-label="¿Cómo te sientes hoy?">
          {FEELINGS.map((f) => (
            <button key={f.key} className="hl-face" onClick={() => onFeel(f.key)}>
              <FaceIcon mood={f.mood} hair={f.hair} size={60} />
              <span>{f.label}</span>
            </button>
          ))}
        </div>
        <div className="hl-feel-foot">
          <button className="btn btn-ghost" onClick={onGoChat}>Prefiero no decirlo</button>
          <button className="btn btn-ghost" onClick={onRelax}>Un momento para respirar</button>
        </div>
      </section>

      {/* 3 · Bloques asimétricos */}
      <section className="hl-blocks" aria-label="Orientación y derechos">
        <button className="hl-block hl-block-orient" onClick={onGoMap}>
          <span className="hl-block-kicker">Centros de ayuda</span>
          <span className="hl-block-title">Encuentra orientación</span>
          <span className="hl-block-text">Comisaría de Familia, hospital y líneas de atención en Tuluá, con un mapa para llegar.</span>
          <span className="hl-block-cta">Ver centros →</span>
        </button>
        <button className="hl-block hl-block-rights" onClick={onGoLegal}>
          <span className="hl-block-kicker">Información jurídica</span>
          <span className="hl-block-title">Tus derechos, explicados</span>
          <span className="hl-block-text">Las leyes y las rutas de atención, con lo que puedes pedir y a dónde acudir.</span>
          <span className="hl-block-cta">Conocer mis derechos →</span>
        </button>
        <div className="hl-block hl-block-line">
          <span className="hl-block-kicker">¿Prefieres hablar con una persona?</span>
          <span className="hl-block-title">Línea 155</span>
          <span className="hl-block-text">Orientación psicosocial y jurídica para mujeres. Gratuita, las 24 horas.</span>
          <a className="btn btn-primary" href="tel:155" aria-label="Llamar a la línea 155">📞 Llamar al 155</a>
        </div>
      </section>
    </>
  );
}