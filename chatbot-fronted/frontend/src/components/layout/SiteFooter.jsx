// Pie de página con las líneas de emergencia.
import React from 'react';
import { AmarisLogo } from '../common/Icons';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-brand"><AmarisLogo size={22} /><span>Amaris</span></div>
      <p>Un espacio de orientación y apoyo. No reemplaza la atención de emergencia ni la asesoría profesional.</p>
      <div className="site-footer-lines">
        <a href="tel:123" aria-label="Llamar a la Policía, línea 123">123 · Policía</a>
        <a href="tel:155" aria-label="Llamar a la línea 155, orientación para mujeres">155 · Orientación a mujeres</a>
      </div>
    </footer>
  );
}
