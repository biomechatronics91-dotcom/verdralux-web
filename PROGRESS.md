# PROGRESS — bucle autocorrectivo de la web VERDRALUX (netlify/)

> En este repositorio el contenido de `netlify/` está en la raíz. `test.sh` detecta las dos disposiciones.

**Objetivo:** que la versión publicable (`netlify/`) pase `./test.sh`, que comprueba:
1. HTML bien formado en las 12 páginas `.html` (DOCTYPE, un solo `<html>/<head>/<body>`, etiquetas abiertas y cerradas en orden, con las reglas de cierre opcional de HTML5).
2. Ninguna ruta rota a `img/`, `lib/`, `fonts/`, PDF u otras páginas: atributos `src`, `href`, `srcset`, `poster`, `og:image` del propio dominio, `url()` del CSS, y rutas escritas dentro del JS (en línea y `lib/*.js`, p. ej. `addScript('lib/three.min.js')`).
3. Todos los `<img>` con atributo `alt`.
4. Meta básicas: `<title>` y `<meta charset>` en todas; `viewport`, `description`, `og:title`, `og:description`, `og:image` en las indexables (se excluyen `panel.html` y `__forms.html`, que llevan `noindex`).
5. JSON que parsean: `netlify/model.json`, `netlify/package.json`, `i18n/es.json`, `i18n/en.json`.

**Límite:** 5 intentos. **Validación:** hook Stop (`.claude/settings.json`) → `verify.sh` → `test.sh`.

## Estado actual: ✅ PASA en el intento 1 de 5 — la web no necesitó ninguna corrección

| Intento | Resultado de test.sh | Fallos leídos | Corrección |
|---|---|---|---|
| 0 (puesta a punto del test) | exit 2 — 10 fallos | `url(%23n)` en las 10 páginas públicas | Falso positivo **del test**: es `filter='url(#n)'` dentro del SVG en línea (data URI) del grano de fondo. Se corrigió el test para ignorar URI `data:` y anclas `#`. La web no se tocó. |
| 0b (puesta a punto del test) | exit 2 — 2 fallos | `"VERDRALUX.pdf"` en index/en línea 927 | Falso positivo **del test**: es el nombre de descarga por defecto (`filename: ...||'VERDRALUX.pdf'`), no una ruta. Se excluyen nombres de descarga. |
| 1 | exit 0 — 0 fallos (12 páginas, 4 JSON) | — | Ninguna. `diff -r` contra la copia original de `netlify/` e `i18n/`: sin cambios. |

## Comprobación de que el test sí detecta errores
En una copia en /tmp se metieron 10 errores a propósito (un `alt` quitado, `og.jpg`, `vlx-net.js`, la fuente Anton, el PDF y `three.min.js` renombrados, la meta description quitada, un `</main>` borrado, `model.json` y `i18n/en.json` rotos). `test.sh` detectó los 10 y salió con código 2; `verify.sh` devolvió 2 con los fallos por stderr, y 0 cuando `stop_hook_active` es true.

## Lo que el test no cubre
- Imágenes o rutas que el JS arma concatenando texto (p. ej. `'img/frasco-'+i+'.webp'`): solo se revisan rutas escritas completas.
- Enlaces externos (no se usa la red) y las funciones `/api/*` de Netlify.
- Validación estricta W3C (atributos permitidos, anidamiento de bloques en línea).

## Notas
- El ejercicio de fizzbuzz (fizzbuzz.sh, su test.sh, verify.sh, PROGRESS.md y la copia de settings.json) se movió a `ejercicio-fizzbuzz/`.
- Los scripts se llaman con `bash` (`bash test.sh`) porque la carpeta compartida no deja ejecutarlos con `./`; el hook usa `bash "$CLAUDE_PROJECT_DIR/verify.sh"`.
- No se publicó ni desplegó nada en Netlify.
