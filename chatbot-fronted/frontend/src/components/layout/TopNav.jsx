// Encabezado
import React from 'react';
import SosButton from '../../features/safety/Sosbutton';
import { AmarisLogo, Icon } from '../common/Icons';

const NAV_ITEMS = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'apoyo', label: 'Apoyo' },
  { id: 'recursos', label: 'Recursos' },
  { id: 'mapa', label: 'Centros' },
];

export default function TopNav({ activeNav, currentUser, onNavigate, onOpenAccount, onSafeExit }) {
  return (
    <header className="top-nav">
      <div className="nav-left">
        <div className="nav-brand" onClick={() => onNavigate('inicio')} style={{ cursor: 'pointer' }}>
          <AmarisLogo size={26} />
          <span className="brand-name">Amaris</span>
        </div>
        <SosButton onNeedLogin={onOpenAccount} />
      </div>
      <nav className="nav-links">
        {NAV_ITEMS.map(item => (
          <button key={item.id} className={`nav-link ${activeNav === item.id ? 'nav-active' : ''}`} onClick={() => onNavigate(item.id)}>
            {item.label}
          </button>
        ))}
      </nav>
      <div className="nav-actions">
        <button
          className="nav-icon-btn"
          onClick={onOpenAccount}
          title={currentUser ? 'Mi cuenta y contactos de emergencia' : 'Iniciar sesión / Registrarme'}
          style={{ position: 'relative' }}
        >
          <Icon.User />
          {currentUser && (
            <span style={{
              position: 'absolute', top: -1, right: -1, width: 8, height: 8,
              borderRadius: '50%', background: '#4caf50', border: '2px solid #fff',
            }} />
          )}
        </button>
        <button className="nav-icon-btn nav-settings" aria-label="Ajustes" title="Ajustes"><Icon.Settings /></button>
        <button className="exit-btn" onClick={onSafeExit} title="Salir de inmediato hacia Google"><Icon.Shield /> Salida Rápida</button>
      </div>
    </header>
  );
}
