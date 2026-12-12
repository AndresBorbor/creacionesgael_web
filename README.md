# Creaciones Gael: web

Catálogo web de **Creaciones Gael**, tienda bazar de manualidades en fomix.
Muestra los productos que la dueña registra por WhatsApp, leyendo la API
(`creacionesgael_api`).

## Qué hace

- Lista los productos con foto, nombre, descripción y precio (destacados primero).
- Filtra por categoría y busca por texto (sin importar tildes).
- Botón "Ver más productos" para cargar la siguiente página.
- Al tocar un producto se abre su detalle con todas sus fotos y, si configuras el
  número, un botón **Pedir por WhatsApp** con el producto ya escrito en el mensaje.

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
| `VITE_WHATSAPP_NUMERO` | Número de la tienda para el botón de WhatsApp (sin `+`). Vacío = sin botón |

Todo lo que empieza con `VITE_` queda visible en el navegador, así que aquí nunca van claves.

## Publicar en Vercel (plan Hobby)

1. Importa este repositorio en Vercel; detecta Vite solo.
2. Agrega `VITE_API_URL` (y si quieres `VITE_WHATSAPP_NUMERO`) en las variables del proyecto.
3. En la API, agrega la URL de Vercel a `CORS_ORIGINS`.

`vercel.json` agrega cabeceras de seguridad (CSP, nosniff, etc.).

## Estructura

```
src/
  App.tsx                     estado del catálogo: filtros, páginas, detalle
  api.ts                      llamadas a la API
  formato.ts                  precio en dólares y enlace de WhatsApp
  components/                 encabezado, filtros, tarjeta, detalle e imagen
  estilos.css                 estilos
tests/                        pruebas
```
