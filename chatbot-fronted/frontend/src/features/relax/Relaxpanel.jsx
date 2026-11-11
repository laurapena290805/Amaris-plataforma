import React, { useState, useEffect, useRef } from 'react';

const INHALE_S = 4;
const EXHALE_S = 6;
const TOTAL_CYCLES = 6;

const GROUNDING_STEPS = [
  { n: 5, text: 'Mira a tu alrededor y nombra 5 cosas que puedas ver.' },
  { n: 4, text: 'Fíjate en 4 cosas que puedas tocar: la ropa, la silla, tus manos…' },
  { n: 3, text: 'Escucha con atención: ¿cuáles son 3 sonidos que oyes ahora?' },
  { n: 2, text: 'Busca 2 cosas que puedas oler (o que te gustaría oler).' },
  { n: 1, text: 'Nombra 1 cosa que te guste de ti o que hoy hayas hecho bien.' },
];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const S = {
  card: {
    background: '#fff', border: '1px solid var(--border)', borderRadius: 16,
    padding: 18, boxShadow: 'var(--shadow)', color: 'var(--text-1)',
  },
  head: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  title: { fontSize: 16, fontWeight: 700 },
  close: { background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: 16 },
  note: { fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.5, marginBottom: 12 },
  tabs: { display: 'flex', gap: 8, marginBottom: 14 },
  tab: (on) => ({
    padding: '8px 14px', borderRadius: 999, fontSize: 13, cursor: 'pointer', fontWeight: 600,
    border: `1px solid ${on ? 'var(--purple)' : 'var(--border)'}`,
    background: on ? 'var(--purple)' : '#fff', color: on ? '#fff' : 'var(--text-2)',
  }),
  stage: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '8px 0' },
  circleBox: { width: 170, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  circle: (scale, secs, animate) => ({
    width: 150, height: 150, borderRadius: '50%',
    background: 'radial-gradient(circle at 35% 30%, var(--purple-light), var(--purple-mid))',
    boxShadow: '0 6px 24px rgba(122,63,209,0.25)',
    transform: `scale(${scale})`,
    transition: animate ? `transform ${secs}s ease-in-out` : 'none',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#fff', fontWeight: 700, fontSize: 22,
  }),
  phase: { fontSize: 18, fontWeight: 700, color: 'var(--purple)' },
  sub: { fontSize: 13, color: 'var(--text-2)', textAlign: 'center', maxWidth: 340, lineHeight: 1.5 },
  btn: {
    padding: '10px 22px', borderRadius: 999, border: 'none', background: 'var(--purple)',
    color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer',
  },
  btnGhost: {
    padding: '10px 18px', borderRadius: 999, border: '1px solid var(--border)',
    background: '#fff', color: 'var(--text-2)', fontSize: 14, cursor: 'pointer',
  },
  row: { display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' },
  step: { textAlign: 'center', padding: '6px 4px' },
  stepN: { fontSize: 44, fontWeight: 800, color: 'var(--purple)', lineHeight: 1 },
  stepT: { fontSize: 15, lineHeight: 1.5, marginTop: 8, color: 'var(--text-1)' },
};

function Breathing() {
  // phase: 'idle' | 'in' | 'out' | 'done'
  const [phase, setPhase] = useState('idle');
  const [left, setLeft] = useState(INHALE_S);
  const [cycle, setCycle] = useState(1);
  const animate = useRef(!prefersReducedMotion()).current;
  const timerRef = useRef(null);

  const stop = () => { clearInterval(timerRef.current); setPhase('idle'); setLeft(INHALE_S); setCycle(1); };
  const start = () => { setCycle(1); setLeft(INHALE_S); setPhase('in'); };

  useEffect(() => {
    if (phase !== 'in' && phase !== 'out') return undefined;
    timerRef.current = setInterval(() => {
      setLeft((l) => (l > 1 ? l - 1 : 0));
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase, cycle]);

  // Cambio de fase cuando el contador llega a 0.
  useEffect(() => {
    if (left !== 0) return;
    if (phase === 'in') { setPhase('out'); setLeft(EXHALE_S); }
    else if (phase === 'out') {
      if (cycle >= TOTAL_CYCLES) { setPhase('done'); }
      else { setCycle((c) => c + 1); setPhase('in'); setLeft(INHALE_S); }
    }
  }, [left, phase, cycle]);

  const running = phase === 'in' || phase === 'out';
  const scale = phase === 'in' ? 1 : (phase === 'out' ? 0.6 : 0.75);
  const secs = phase === 'in' ? INHALE_S : EXHALE_S;

  return (
    <div style={S.stage}>
      <div style={S.circleBox}>
        <div style={S.circle(scale, secs, animate && running)} aria-hidden="true">
          {running ? left : ''}
        </div>
      </div>

      <div style={S.phase} role="status" aria-live="polite">
        {phase === 'idle' && 'Cuando quieras, empezamos'}
        {phase === 'in' && 'Inhala suavemente por la nariz'}
        {phase === 'out' && 'Exhala despacio, soltando el aire'}
        {phase === 'done' && 'Muy bien. Puedes repetirlo cuando quieras.'}
      </div>

      {running && <div style={S.sub}>Ciclo {cycle} de {TOTAL_CYCLES}</div>}
      {phase === 'idle' && (
        <div style={S.sub}>
          Inhalamos 4 segundos y exhalamos 6. Si te mareas o algo te incomoda, para y
          mira a tu alrededor: no pasa nada.
        </div>
      )}

      <div style={S.row}>
        {!running
          ? <button style={S.btn} onClick={start}>{phase === 'done' ? 'Repetir' : 'Empezar'}</button>
          : <button style={S.btnGhost} onClick={stop}>Detener</button>}
      </div>
    </div>
  );
}

function Grounding() {
  const [i, setI] = useState(-1);   // -1 = intro
  const done = i >= GROUNDING_STEPS.length;
  const step = GROUNDING_STEPS[i];

  return (
    <div style={S.stage}>
      {i === -1 && (
        <>
          <div style={S.sub}>
            Esta técnica ayuda a volver al presente usando los sentidos. Ve a tu ritmo
            y salta cualquier paso que no quieras hacer.
          </div>
          <button style={S.btn} onClick={() => setI(0)}>Empezar</button>
        </>
      )}
      {i >= 0 && !done && (
        <div style={S.step} role="status" aria-live="polite">
          <div style={S.stepN}>{step.n}</div>
          <div style={S.stepT}>{step.text}</div>
          <div style={{ ...S.row, marginTop: 14 }}>
            <button style={S.btn} onClick={() => setI(i + 1)}>
              {i === GROUNDING_STEPS.length - 1 ? 'Terminar' : 'Siguiente'}
            </button>
            <button style={S.btnGhost} onClick={() => setI(-1)}>Salir</button>
          </div>
        </div>
      )}
      {done && (
        <>
          <div style={S.phase}>Lo hiciste muy bien.</div>
          <div style={S.sub}>Estás aquí, y estás a salvo en este momento. Puedes volver a la conversación cuando quieras.</div>
          <button style={S.btnGhost} onClick={() => setI(-1)}>Repetir</button>
        </>
      )}
    </div>
  );
}

export default function RelaxPanel({ onClose }) {
  const [tab, setTab] = useState('breath');
  return (
    <div style={S.card}>
      <div style={S.head}>
        <span style={S.title}>🌿 Un momento para ti</span>
        <button style={S.close} onClick={onClose} aria-label="Cerrar">✕</button>
      </div>
      <div style={S.note}>
        Puedes detenerte cuando quieras. Si estás en peligro ahora, usa el botón SOS o llama al 123.
      </div>
      <div style={S.tabs} role="tablist">
        <button role="tab" aria-selected={tab === 'breath'} style={S.tab(tab === 'breath')} onClick={() => setTab('breath')}>Respirar</button>
        <button role="tab" aria-selected={tab === 'ground'} style={S.tab(tab === 'ground')} onClick={() => setTab('ground')}>Aquí y ahora</button>
      </div>
      {tab === 'breath' ? <Breathing /> : <Grounding />}
    </div>
  );
}