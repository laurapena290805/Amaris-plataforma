// Emergencia 24/7, siempre visible.
import React from 'react';
import { Icon } from '../common/Icons';

export default function EmergencyBar({ currentUser, onOpenAccount }) {
  return (
    <div className="emergency-bar">
      <span className="emerg-label">EMERGENCIA 24/7</span>
      <div className="emerg-btns">
        <a href="tel:112" className="emerg-btn">Comisaría de Familia</a>
        <a href="tel:123" className="emerg-btn">Línea 123 — Policía</a>
        <a href="tel:155" className="emerg-btn emerg-primary"><Icon.Phone /> Línea 155 — Mujer</a>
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
    </div>
  );
}
