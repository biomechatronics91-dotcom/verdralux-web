# VERDRALUX Four · web

Sitio estático, sin compilación. La raíz de este repositorio es el sitio.

- **Producción:** https://verdralux.netlify.app, en Netlify. Con el repositorio conectado al proyecto `verdralux`, cada cambio en `main` se publica solo (configuración en `netlify.toml`).
- **Copia estática:** https://biomechatronics91-dotcom.github.io/verdralux-web/ (GitHub Pages).
- **Probar en local:** `python3 -m http.server` y abrir http://localhost:8000
- **Comprobar antes de subir:** `bash test.sh` (HTML, rutas, `alt`, metadatos y JSON)

## Qué no funciona en GitHub Pages

Reservas, lista de espera, contador y `panel.html` usan formularios y funciones de Netlify (`netlify.toml`, `netlify/functions/`). En Pages se ve la web, pero esas partes no guardan datos; por eso la versión oficial es la de Netlify.

## Archivos

| Ruta | Contenido |
|---|---|
| `index.html`, `en.html` | Portada en español e inglés |
| `preventa*.html`, `legal*.html` | Preventa y avisos legales |
| `blue-dream.html`, `gelato.html`, `sour-diesel.html`, `wedding-cake.html` | Series de cápsulas |
| `img/`, `fonts/`, `lib/`, `model.json` | Recursos y visor 3D |
| `lib/asesor.js`, `netlify/functions/asesor/` | Agente de ventas: chat y función con IA. Datos y límites que usa: `conocimiento.mjs`. Topes: variables `VLX_TOPE_DIA` (40) y `VLX_TOPE_MES` (400) |
| `i18n/` | Textos de la primera versión |
| `test.sh`, `verify.sh`, `.claude/`, `PROGRESS.md` | Comprobaciones automáticas |

Los originales pesados (renders PNG, vídeos, versiones anteriores) no están aquí.
