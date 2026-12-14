import React, { useEffect, useState } from 'react';
import { Icon } from '../common/Icons';
import { HELP_CENTERS } from '../../features/help/helpCenters';

const comisaria = HELP_CENTERS.find((c) => c.id === 'comisaria-familia');
const telComisaria = comisaria?.phone ? comisaria.phone.replace(/[^\d+]/g, '') : '';

const LINEAS = {
  comisaria: {
    titulo: 'Comisaría de Familia de Tuluá',
    tel: telComisaria ? `+57${telComisaria}` : '',
    mostrar: comisaria?.phone || '',
    que: 'Atiende casos de violencia intrafamiliar y puede dictar medidas de protección para ti y tu familia.',
    cuando: 'Cuando quieras pedir una medida de protección o denunciar violencia en tu hogar, y no estés en peligro inmediato.',
    mano: ['Tu documento de identidad', 'Qué pasó, desde cuándo y quién lo hizo', 'Fotos, mensajes o certificados médicos, si los tienes (no son obligatorios)'],
    nota: `Atiende en horario de oficina${comisaria?.address ? ` (${comisaria.address})` : ''}. Si estás en peligro ahora o es fuera de horario, llama a la Línea 123.`,
  },
  policia: {
    titulo: 'Línea 123 — Policía y emergencias',
    tel: '123',
    mostrar: '123',
    que: 'Línea única de emergencias. Envía a la Policía y a los servicios de emergencia a donde estés.',
    cuando: 'Cuando estás en peligro inmediato, te están agrediendo o temes que lo hagan ahora mismo.',
    mano: ['Dónde estás (dirección o un punto de referencia)', 'Qué está pasando, en pocas palabras', 'Si el agresor está cerca y si tiene armas'],
    nota: 'Si no puedes hablar, no cuelgues: sigue en la línea. Puedes hablar bajito.',
  },
  mujer: {
    titulo: 'Línea 155 — Orientación para mujeres',
    tel: '155',
    mostrar: '155',
    que: 'Línea gratuita y confidencial de orientación para mujeres víctimas de violencia. Te escuchan, te explican tus derechos y te indican a dónde acudir.',
    cuando: 'Cuando necesites hablar con alguien, no sepas qué hacer o quieras saber cómo denunciar, aunque no estés en peligro inmediato.',
    mano: ['No necesitas nada para llamar', 'Si quieres, ten a la mano tu ciudad y lo que ha pasado, para que te orienten mejor'],
    nota: 'Es gratuita y atiende las 24 horas. Si estás en peligro inmediato, llama primero a la Línea 123.',
  },
};

const S = {
  fondo: { position: 'fixed', inset: 0, background: 'rgba(30,20,40,.55)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 },
  caja: { background: '#fff', borderRadius: 18, maxWidth: 420, width: '100%', maxHeight: '90vh', overflowY: 'auto', padding: '20px 20px 16px', boxShadow: '0 12px 40px rgba(0,0,0,.25)' },
  h: { margin: '0 0 10px', fontSize: 18, color: 'var(--text-1)' },
  b: { margin: '10px 0 4px', fontSize: 13, fontWeight: 700, color: 'var(--purple)' },
  p: { margin: 0, fontSize: 14, lineHeight: 1.45, color: 'var(--text-1)' },
  ul: { margin: '2px 0 0', paddingLeft: 18, fontSize: 14, lineHeight: 1.45, color: 'var(--text-1)' },
  nota: { margin: '12px 0 0', padding: '8px 10px', borderRadius: 10, background: 'var(--purple-light)', fontSize: 13, lineHeight: 1.4, color: 'var(--text-2)' },
  fila: { display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' },
  llamar: { flex: 1, minWidth: 150, padding: '11px 14px', borderRadius: 999, background: '#C62828', color: '#fff', fontWeight: 700, fontSize: 14, textAlign: 'center', textDecoration: 'none' },
  cerrar: { padding: '11px 16px', borderRadius: 999, border: '1px solid var(--border)', background: '#fff', color: 'var(--text-1)', fontWeight: 600, fontSize: 14, cursor: 'pointer' },
};

function LineaSheet({ linea, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div style={S.fondo} onClick={onClose} role="presentation">
      <div style={S.caja} role="dialog" aria-modal="true" aria-label={linea.titulo} onClick={(e) => e.stopPropagation()}>
        <h2 style={S.h}>{linea.titulo}</h2>
        <p style={S.p}>{linea.que}</p>
        <div style={S.b}>¿Cuándo llamar?</div>
        <p style={S.p}>{linea.cuando}</p>
        <div style={S.b}>Ten a la mano</div>
        <ul style={S.ul}>{linea.mano.map((m) => <li key={m}>{m}</li>)}</ul>
        <p style={S.nota}>{linea.nota}</p>
        <div style={S.fila}>
          {linea.tel && <a style={S.llamar} href={`tel:${linea.tel}`}>📞 Llamar al {linea.mostrar}</a>}
          <button type="button" style={S.cerrar} onClick={onClose}>Ahora no</button>
        </div>
      </div>
    </div>
  );
}

export default function EmergencyBar({ currentUser, onOpenAccount }) {
  const [abierta, setAbierta] = useState(null);
  const cerrar = () => setAbierta(null);

  return (
    <div className="emergency-bar">
      <span className="emerg-label">EMERGENCIA 24/7</span>
      <div className="emerg-btns">
        <button type="button" className="emerg-btn" onClick={() => setAbierta('comisaria')}>Comisaría de Familia</button>
        <button type="button" className="emerg-btn" onClick={() => setAbierta('policia')}>Línea 123 — Policía</button>
        <button type="button" className="emerg-btn emerg-primary" onClick={() => setAbierta('mujer')}><Icon.Phone /> Línea 155 — Mujer</button>
        {!currentUser && (
          <button
            className="emerg-btn"
            onClick={onOpenAccount}
            style={{ cursor: 'pointer', border: 'none' }}
            title="Registra un contacto de confianza para que la app pueda avisarle en caso de emergencia"
          >
            🆘 Configura tu contacto de emergencia
          </button>
        )}
      </div>
      {abierta && <LineaSheet linea={LINEAS[abierta]} onClose={cerrar} />}
    </div>
  );
}