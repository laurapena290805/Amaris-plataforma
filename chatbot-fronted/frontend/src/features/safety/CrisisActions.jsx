import React, { useState } from 'react';
import { authFetch } from '../../services/authService';
import { LINEA_SALUD_MENTAL } from './crisis';

const S = {
  wrap: { display: 'flex', flexDirection: 'column', gap: 8, margin: '4px 0 10px 44px', maxWidth: 360 },
  call: {
    display: 'block', padding: '10px 14px', borderRadius: 999, textAlign: 'center',
    background: '#C62828', color: '#fff', fontWeight: 700, fontSize: 14, textDecoration: 'none',
  },
  call2: {
    display: 'block', padding: '10px 14px', borderRadius: 999, textAlign: 'center',
    background: '#fff', color: 'var(--text-1)', border: '1px solid var(--border)', fontWeight: 600, fontSize: 14, textDecoration: 'none',
  },
  notify: {
    padding: '10px 14px', borderRadius: 999, border: '1px solid var(--purple)',
    background: 'var(--purple)', color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer',
  },
  note: { fontSize: 13, color: 'var(--text-2)', lineHeight: 1.4 },
};

export default function CrisisActions({ onNeedLogin }) {
  const [estado, setEstado] = useState('idle'); // idle | sending | sent | none | error
  const [detalle, setDetalle] = useState('');

  const avisar = async () => {
    setEstado('sending');
    let lat = null, lng = null;
    try {
      const pos = await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no, { timeout: 8000, maximumAge: 120000 }));
      lat = pos.coords.latitude; lng = pos.coords.longitude;
    } catch { /* sin ubicación, seguimos */ }
    try {
      const res = await authFetch('/alert/trigger', {
        method: 'POST',
        body: JSON.stringify({ image: '', lat, lng, kind: 'crisis' }),
      });
      if (!res.ok) throw new Error('http');
      const data = await res.json();
      if (data.alert_sent) setEstado('sent');
      else { setEstado('none'); setDetalle(data.reason || 'Ninguno de tus contactos ha activado Telegram todavía.'); }
    } catch (e) {
      if (String(e.message).includes('sesión')) { setEstado('idle'); setDetalle('Inicia sesión y registra un contacto para poder avisarle.'); onNeedLogin?.(); }
      else setEstado('error');
    }
  };

  return (
    <div style={S.wrap} role="group" aria-label="Opciones de ayuda inmediata">
      <a style={S.call} href={`tel:${LINEA_SALUD_MENTAL}`}>📞 Llamar a la Línea {LINEA_SALUD_MENTAL}</a>
      <a style={S.call2} href="tel:123">Llamar a la Línea 123 (emergencias)</a>
      {estado !== 'sent' && (
        <button style={S.notify} onClick={avisar} disabled={estado === 'sending'}>
          {estado === 'sending' ? 'Enviando…' : '💜 Avisar a mi contacto de emergencia'}
        </button>
      )}
      {estado === 'sent' && <div style={S.note}>✓ Le enviamos un mensaje a tu contacto para que te busque.</div>}
      {estado === 'none' && <div style={S.note}>{detalle}</div>}
      {estado === 'error' && <div style={S.note}>No se pudo enviar el aviso. Por favor llama tú misma a una persona de confianza.</div>}
      {detalle && estado === 'idle' && <div style={S.note}>{detalle}</div>}
    </div>
  );
}