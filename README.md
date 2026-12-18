# Creaciones Gael: web

Catálogo web de **Creaciones Gael**, tienda bazar de manualidades en fomix.
Muestra los productos que la dueña registra por WhatsApp, leyendo la API
(`creacionesgael_api`).

## Qué hace

- Portada con piezas de fomix que flotan y rebotan al tocarlas.
- Catálogo con foto, nombre, descripción y precio (destacados primero), por páginas.
- Filtro por categoría y búsqueda por texto (sin importar tildes).
- Favoritos con el corazón de cada tarjeta. Se guardan en el navegador, sin cuenta.
- Ficha de cada producto con todas sus fotos, disponibilidad, cantidad y el botón
  **Pedir por WhatsApp**, que abre el chat con el pedido ya escrito y el enlace del producto.
- Cada producto tiene su propio enlace (`?producto=<id>`) para compartirlo; el botón
  "atrás" del teléfono cierra la ficha.
- Estados cuidados: carga con tarjetas de muestra, lista vacía y error con botón para reintentar.

## Diseño

Estilo de arcilla (*claymorphism*): superficies suaves y abultadas con sombras
interiores, colores de fomix (durazno, rosado, amarillo) y letras redondeadas
(Fredoka para títulos, Nunito para el texto). Las microinteracciones hacen que se
sienta viva: botones que se aplastan al presionarlos, tarjetas que se inclinan con el
ratón, chispas al guardar un favorito y la ficha que se abre con un rebote.

- Móvil primero: dos columnas en el teléfono y la ficha sale desde abajo como una hoja.
- Accesible: botones reales, foco visible, la ficha atrapa el foco, se cierra con Escape
  y devuelve el foco a la tarjeta; textos con contraste suficiente.
- Si el sistema pide menos movimiento (`prefers-reduced-motion`), las animaciones se apagan.
- Modo oscuro automático según el sistema.
- Las fuentes vienen incluidas (`@fontsource`), sin llamar a Google Fonts.

El prototipo visual (una sola página HTML con productos de ejemplo) está en
`prototipo/index.html`. Se abre directo en el navegador, sin instalar nada.

## Tecnología

- React 19 con Vite (aplicación de una sola página; no usa React Server Components)
- TypeScript
- Vitest + Testing Library para las pruebas

## Puesta en marcha local

1. `npm install`
2. Copia `.env.example` a `.env` y pon la URL de la API en `VITE_API_URL`.
3. Arranca la API (puede ser con `DATA_SOURCE=memoria` para tener productos de ejemplo).
4. `npm run dev` y abre `http://localhost:5173`

Pruebas: `npm test` · Tipos: `npm run typecheck` · Compilar: `npm run build`

## Variables de entorno

| Variable | Para qué sirve |
| --- | --- |
| `VITE_API_URL` | URL de la API |
| `VITE_WHATSAPP_NUMERO` | Número de la tienda para el botón de WhatsApp (sin `+`). Vacío = sin botón ni selector de cantidad |

Todo lo que empieza con `VITE_` queda visible en el navegador, así que aquí nunca van claves.

## Publicar en Vercel (plan Hobby)

1. Importa este repositorio en Vercel; detecta Vite solo.
2. Agrega `VITE_API_URL` (y si quieres `VITE_WHATSAPP_NUMERO`) en las variables del proyecto.
3. En la API, agrega la URL de Vercel a `CORS_ORIGINS`.

`vercel.json` agrega cabeceras de seguridad (CSP, nosniff, etc.).

## Estructura

```
src/
  App.tsx                     estado del catálogo: filtros, páginas, favoritos, ficha
  api.ts                      llamadas a la API
  ruta.ts                     enlace propio de cada producto (?producto=id)
  formato.ts                  precio en dólares, búsqueda sin tildes y enlace de WhatsApp
  hooks/                      favoritos, avisos y "menos movimiento"
  components/
    Encabezado.tsx            logo, buscador y favoritos
    Portada.tsx               portada animada y pasos para pedir
    Categorias.tsx            filtros por categoría
    TarjetaProducto.tsx       tarjeta del catálogo
    DetalleProducto.tsx       ficha del producto
    Estados.tsx               cargando, vacío y error
    Avisos.tsx                mensajes cortos abajo
    Dibujos.tsx, Iconos.tsx   ilustraciones y iconos en SVG
  estilos.css                 estilos (arcilla, animaciones, modo oscuro)
prototipo/index.html          prototipo visual independiente
tests/                        pruebas
```

## Docker

`Dockerfile` con dos etapas: `dev` (servidor de Vite) y `prod` (nginx sin privilegios en el
puerto 8080, con las mismas cabeceras de seguridad que `vercel.json`). `VITE_API_URL` y
`VITE_WHATSAPP_NUMERO` se pasan como argumentos de compilación porque quedan dentro del
JavaScript:

```bash
docker build --target prod --build-arg VITE_API_URL=https://api.ejemplo.com -t creacionesgael/web .
docker run -p 8080:8080 creacionesgael/web
```

`CSP_CONNECT_EXTRA` y `CSP_IMG_EXTRA` añaden orígenes a la CSP (solo en local, para la API y
el Storage por http). Para todo junto: `npm run docker:up` en el
[espacio de trabajo](https://github.com/AndresBorbor/creacionesgael).

## SEO y vistas previas

`npm run build` termina con `scripts/prerender.mjs`, que lee los productos de la API y
genera en `dist/`:

- `producto/<id>/index.html` por cada producto activo, con título, descripción, foto y
  precio en Open Graph (lo que muestra WhatsApp o Facebook al compartir el enlace) y datos
  estructurados `Product` para Google (precio en USD y disponibilidad).
- La portada con datos `Store` y `WebSite`, y las páginas `/privacidad` y `/terminos`.
- `sitemap.xml` y `robots.txt` (el sitemap solo si hay `VITE_SITE_URL`).

React se monta encima de cada página; los enlaces viejos `/?producto=<id>` siguen
funcionando. Si la API no responde al compilar, el build sigue y genera solo la portada y
las páginas legales (con `PRERENDER_ESTRICTO=1`, falla). Los productos nuevos aparecen en
su página estática al volver a desplegar; mientras tanto, Google los ve igual (ejecuta el
JavaScript) y el enlace abre la ficha.

En producción: define `VITE_SITE_URL`, verifica el dominio en Google Search Console
(`GOOGLE_SITE_VERIFICATION`) y envía `https://<dominio>/sitemap.xml`.

## Legal

`/privacidad` y `/terminos` (`src/components/PaginaLegal.tsx`) son una base para una tienda
pequeña en Ecuador (LOPDP, Defensa del Consumidor, propiedad intelectual). No son asesoría
legal: conviene que las revise un abogado. Si cambian, actualiza `legalActualizado` en
`src/sitio.ts`.
