#!/usr/bin/env python3
"""
reorganizar_frontend.py — Ordena el frontend de Amaris en carpetas por función.

Uso (desde la carpeta "frontend", la que contiene "src" y "src_nuevo"):
    python reorganizar_frontend.py --simular     (solo muestra lo que haría; no cambia nada)
    python reorganizar_frontend.py               (lo hace)

Qué hace, en este orden:
  1. Hace una COPIA COMPLETA de src en src_respaldo (si algo sale mal, ahí está todo).
  2. Conserva TU firebase.js (tiene tu configuración real) moviéndolo a src/services/.
  3. Borra la carpeta src/components antigua (todos los archivos sueltos).
  4. Copia la estructura nueva (src_nuevo) dentro de src.
  5. Revisa App.js, index.js y demás archivos sueltos de src y avisa si alguna importación quedó rota.
NO toca App.js, App.css, index.js ni ningún otro archivo que esté directamente en src.
"""
import argparse
import re
import shutil
import sys
from pathlib import Path

# Importaciones antiguas → dónde están ahora (solo para dar una pista si algo queda roto)
PISTAS = {
    'components/firebase': 'services/firebase', 'components/authService': 'services/authService',
    'components/Chatbot': 'features/chat/ChatBot', 'components/ChatBot': 'features/chat/ChatBot',
    'components/ChatBot.css': 'styles/app.css',
}


def existe_import(base: Path, destino: str) -> bool:
    ruta = (base / destino).resolve()
    candidatos = [ruta] + [Path(str(ruta) + e) for e in ('.js', '.jsx', '.css', '.json')] + [ruta / 'index.js', ruta / 'index.jsx']
    return any(c.is_file() for c in candidatos)


def revisar_importaciones(src: Path):
    rotas = []
    for archivo in sorted(src.glob('*.js')) + sorted(src.glob('*.jsx')):
        texto = archivo.read_text(encoding='utf-8', errors='replace')
        for m in re.finditer(r"""(?:import\s+(?:[^'"]*?\s+from\s+)?|require\()\s*['"](\.[^'"]+)['"]""", texto):
            destino = m.group(1)
            if not existe_import(archivo.parent, destino):
                clave = destino.lstrip('./')
                pista = next((v for k, v in PISTAS.items() if clave.startswith(k)), None)
                rotas.append((archivo.name, destino, pista))
    return rotas


def main() -> int:
    ap = argparse.ArgumentParser(description='Ordena el frontend de Amaris en carpetas por función.')
    ap.add_argument('--simular', action='store_true', help='solo muestra lo que haría')
    ap.add_argument('--carpeta', default='.', help='carpeta "frontend" (por defecto, la actual)')
    a = ap.parse_args()

    raiz = Path(a.carpeta).resolve()
    src, nuevo, respaldo = raiz / 'src', raiz / 'src_nuevo', raiz / 'src_respaldo'

    def parar(msg):
        print(f'\n✗ {msg}\n  No se cambió nada.')
        return 1

    if not src.is_dir():
        return parar(f'No encuentro la carpeta "src" en {raiz}. Ejecuta este archivo desde la carpeta "frontend".')
    if respaldo.exists():
        return parar('Ya existe "src_respaldo": parece que esto ya se ejecutó. Si quieres repetirlo, renombra o borra esa carpeta.')
    if not nuevo.is_dir():
        return parar('No encuentro "src_nuevo". Copia esa carpeta junto a "src" (viene en el paquete).')

    firebase = next((p for p in (src / 'components' / 'firebase.js', src / 'firebase.js', src / 'services' / 'firebase.js') if p.is_file()), None)
    if firebase is None:
        return parar('No encuentro tu firebase.js (con la configuración de Firebase). Sin él no continúo, para no perderla.')

    antiguos = [p for p in (src / 'components').glob('*') if p.is_file()] if (src / 'components').is_dir() else []
    print(f'Carpeta del proyecto: {raiz}')
    print(f'Tu firebase.js (se conserva tal cual): {firebase.relative_to(raiz)}  →  src/services/firebase.js')
    print(f'Archivos sueltos antiguos en src/components que se reemplazan: {len(antiguos)}')
    print(f'Archivos de la estructura nueva: {sum(1 for p in nuevo.rglob("*") if p.is_file())}')
    print('NO se tocan: ' + ', '.join(p.name for p in sorted(src.iterdir()) if p.is_file()) )

    if a.simular:
        print('\n(simulación: no se cambió nada)')
        return 0

    shutil.copytree(src, respaldo)
    print('\n1. Respaldo hecho en src_respaldo')

    (nuevo / 'services').mkdir(parents=True, exist_ok=True)
    shutil.copy2(firebase, nuevo / 'services' / 'firebase.js')
    print('2. Tu firebase.js quedó en la estructura nueva')

    if (src / 'components').is_dir():
        shutil.rmtree(src / 'components')
    if firebase == src / 'firebase.js':
        firebase.unlink()
    print('3. Archivos antiguos retirados')

    shutil.copytree(nuevo, src, dirs_exist_ok=True)
    shutil.rmtree(nuevo)
    print('4. Estructura nueva copiada')

    rotas = revisar_importaciones(src)
    print('5. Revisión de App.js, index.js y demás archivos sueltos:')
    if not rotas:
        print('   ✓ todas sus importaciones apuntan a archivos que existen')
    for archivo, destino, pista in rotas:
        print(f'   ✗ {archivo} importa "{destino}", que ya no existe' + (f'  →  cámbialo por "./{pista}"' if pista else ''))

    print('\nListo. Siguientes pasos:')
    print('  • npm install leaflet     (solo si aún no lo tenías)')
    print('  • npm start               (y recarga con Ctrl+F5)')
    print('  • Si todo funciona puedes borrar src_respaldo. Si algo falla, borra src y renombra src_respaldo a src.')
    return 1 if rotas else 0


if __name__ == '__main__':
    sys.exit(main())
