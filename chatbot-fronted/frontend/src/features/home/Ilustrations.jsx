import React from 'react';

const INK = '#3f6f5f'; 

export const NODE_POS = {
  apoyo:       { x: 18, y: 50 },
  orientacion: { x: 50, y: 15.5 },
  recursos:    { x: 83, y: 44 },
};

const LEAVES = [
  [110, 188, -150, '#cfe5d3'], [122, 176, -110, '#b9d8c4'], [98, 200, 170, '#e0d8f2'], [136, 206, -170, '#cfe5d3'],
  [150, 222, -140, '#f3e6c8'], [168, 240, -165, '#b9d8c4'], [126, 160, -120, '#cfe5d3'], [118, 146, -90, '#e0d8f2'],
  [292, 182, -30, '#cfe5d3'], [304, 170, -60, '#b9d8c4'], [282, 196, 10, '#e0d8f2'], [264, 210, -20, '#f3e6c8'],
  [248, 226, -10, '#cfe5d3'], [286, 166, -70, '#b9d8c4'], [300, 150, -90, '#cfe5d3'], [268, 190, 0, '#b9d8c4'],
  [196, 98, -100, '#cfe5d3'], [204, 108, -60, '#e0d8f2'], [188, 118, -140, '#b9d8c4'], [214, 124, -30, '#cfe5d3'],
  [172, 130, -150, '#f3e6c8'], [232, 112, -20, '#b9d8c4'], [166, 114, -160, '#cfe5d3'], [238, 100, -40, '#e0d8f2'],
  [200, 158, -90, '#cfe5d3'], [182, 148, -170, '#b9d8c4'], [220, 146, -10, '#f3e6c8'],
];
const LEAF_PATH = 'M0 0 C 7 -11 20 -11 28 0 C 20 11 7 11 0 0 Z';

export function TreeOfLife() {
  return (
    <svg viewBox="0 0 400 360" role="presentation" aria-hidden="true" focusable="false">
      {/* halos de los tres accesos */}
      <circle cx="72"  cy="180" r="56" fill="#e3f1e7" />
      <circle cx="200" cy="56"  r="52" fill="#e8e2f6" />
      <circle cx="332" cy="158" r="54" fill="#fbf0d4" />
      {/* suelo y raíces */}
      <path d="M36 338 C 120 322 280 322 364 338" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
      <path d="M200 334 C 188 340 170 342 156 340 M200 334 C 214 341 232 343 246 340" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
      {/* tronco y ramas */}
      <g fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M200 334 C 198 292 204 252 200 206" />
        <path d="M201 262 C 170 244 140 222 112 190" />
        <path d="M200 250 C 232 236 262 214 292 184" />
        <path d="M200 206 C 198 170 202 130 200 96" />
        <g strokeWidth="1.8">
          <path d="M150 224 C 140 206 132 192 120 176" />
          <path d="M248 224 C 262 210 274 196 286 178" />
          <path d="M200 150 C 182 138 172 128 164 114" />
          <path d="M200 134 C 218 124 228 114 236 100" />
        </g>
      </g>
      {/* hojas */}
      <g stroke={INK} strokeWidth="1.1" strokeLinejoin="round">
        {LEAVES.map(([x, y, r, fill], i) => (
          <path key={i} d={LEAF_PATH} fill={fill} transform={`translate(${x} ${y}) rotate(${r})`} />
        ))}
      </g>
    </svg>
  );
}

export function NodeIcon({ name, size = 26 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', focusable: 'false' };
  if (name === 'apoyo') return (<svg {...common}><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V16H6.5A2.5 2.5 0 0 1 4 13.5z" /><path d="M8.5 9.5h7M8.5 12.5h4" /></svg>);
  if (name === 'orientacion') return (<svg {...common}><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></svg>);
  return (<svg {...common}><path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V18c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z" /><path d="M12 6v12.5" /></svg>);
}

const HAIR = {
  1: 'M15 31 C 11 15 22 7 32 7 C 44 7 54 16 49 31 C 46 23 40 17 32 17 C 24 17 18 23 15 31',
  2: 'M15 31 C 11 15 22 7 32 7 C 44 7 54 16 49 31 C 46 23 40 17 32 17 C 24 17 18 23 15 31 M15 31 C 14 43 12 51 9 58 M49 31 C 50 43 52 51 55 58',
  3: 'M16 30 C 14 17 23 10 32 10 C 42 10 51 17 48 30 C 45 22 40 18 32 18 C 24 18 19 22 16 30 M24 10 C 24 4 29 2 32 2 C 36 2 40 4 40 10',
  4: 'M15 32 C 10 22 14 10 24 9 C 28 4 38 4 42 9 C 52 10 56 22 49 32 C 48 24 42 18 32 18 C 22 18 16 24 15 32',
};
const FACES = {
  calma:     { eyes: <><path d="M23 32 q3.5 3 7 0" /><path d="M34 32 q3.5 3 7 0" /></>, mouth: <path d="M27 42 q5 4 10 0" /> },
  triste:    { eyes: <><circle cx="27" cy="32" r="1.3" fill="currentColor" /><circle cx="37" cy="32" r="1.3" fill="currentColor" /><path d="M22 27 L30 25.5" /><path d="M42 27 L34 25.5" /></>, mouth: <path d="M27 44 q5 -4 10 0" /> },
  miedo:     { eyes: <><circle cx="27" cy="32" r="2.3" /><circle cx="37" cy="32" r="2.3" /><path d="M22 25 q5 -3 9 -1" /><path d="M42 25 q-5 -3 -9 -1" /></>, mouth: <ellipse cx="32" cy="43" rx="2.4" ry="3" /> },
  enojo:     { eyes: <><circle cx="27" cy="32" r="1.3" fill="currentColor" /><circle cx="37" cy="32" r="1.3" fill="currentColor" /><path d="M21 26 L30 29" /><path d="M43 26 L34 29" /></>, mouth: <path d="M27 43 h10" /> },
  confusion: { eyes: <><circle cx="27" cy="32" r="1.3" fill="currentColor" /><circle cx="37" cy="32" r="1.3" fill="currentColor" /><path d="M22 27 L30 27" /><path d="M34 24.5 q4 -2 8 1" /></>, mouth: <path d="M27 43 q2.5 -3 5 0 t5 0" /> },
  neutral:   { eyes: <><circle cx="27" cy="32" r="1.3" fill="currentColor" /><circle cx="37" cy="32" r="1.3" fill="currentColor" /></>, mouth: <path d="M28 43 h8" /> },
};

export function FaceIcon({ mood = 'neutral', hair = 1, size = 56 }) {
  const f = FACES[mood] || FACES.neutral;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M32 14 C 22 14 16 21 16 31 C 16 43 23 52 32 52 C 41 52 48 43 48 31 C 48 21 42 14 32 14 Z" />
      <path d={HAIR[hair] || HAIR[1]} />
      {f.eyes}
      {f.mouth}
      <path d="M26 52 C 26 56 24 58 20 60 M38 52 C 38 56 40 58 44 60" opacity="0.7" />
    </svg>
  );
}

const SPRIG_LEAVES = [
  [40, 118, -60, '#cfe5d3'], [58, 100, -40, '#b9d8c4'], [78, 84, -70, '#cfe5d3'], [100, 70, -30, '#e0d8f2'],
  [124, 58, -55, '#b9d8c4'], [150, 48, -25, '#cfe5d3'], [176, 40, -45, '#f3e6c8'], [52, 134, 20, '#b9d8c4'],
  [84, 112, 10, '#cfe5d3'], [118, 92, 5, '#e0d8f2'], [156, 72, 0, '#cfe5d3'],
];
export function Sprig() {
  return (
    <svg viewBox="0 0 220 160" role="presentation" aria-hidden="true" focusable="false">
      <path d="M14 150 C 40 128 70 100 104 76 C 134 56 170 40 206 34" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <g stroke={INK} strokeWidth="1" strokeLinejoin="round" opacity="0.85">
        {SPRIG_LEAVES.map(([x, y, r, fill], i) => (
          <path key={i} d={LEAF_PATH} fill={fill} transform={`translate(${x} ${y}) rotate(${r})`} />
        ))}
      </g>
    </svg>
  );
}