# UMBRA: El Último Guardián

UMBRA: El Último Guardián — aventura épica en Phaser 3.

## Cómo ejecutar la intro

Necesitas un servidor local (los assets no cargan con `file://`):

```bash
# Con Python 3
cd "UMBRA - GAME"
python -m http.server 8080
```

Abre en el navegador: `http://localhost:8080`

También puedes usar la extensión **Live Server** de VS Code/Cursor.

## Controles

- La intro avanza sola por las 4 escenas cinematográficas.
- **ESC** — salta directo a la pantalla de título (útil para probar o presentar).
- Al final, **cualquier tecla** o clic reinicia la intro.

## Efectos cinematográficos

- Barras tipo película (letterbox), zoom y paneo de cámara
- Transiciones a negro entre capítulos
- Ralentí en el salto final, “hit stop” en golpes, flashes y ondas de choque
- Tarjetas de capítulo (Prólogo, Capítulo II, III)
- Filtros de color por escena (cálido → frío → rojo épico)

## Estructura

- `index.html` — entrada
- `js/scenes/CinematicIntro.js` — secuencia de las 4 escenas
- `assets/backgrounds/bg4/` — fondo del castillo (background 4) en capas con parallax animado
- `assets/` — Kael, enemigos, Umbra y efectos VFX
- Niveles 1–3: misma escena `Level1Scene` con mapa, enemigos y jefe trío distintos por nivel
- Reimportar sprites: `scripts/import-campaign-assets.ps1`
