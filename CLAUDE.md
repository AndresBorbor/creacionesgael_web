# creacionesgael_web

Catálogo web de Creaciones Gael: React 19 + Vite, estilo claymorphism con modo claro y
oscuro. Puerto 5173. Lee productos de la API (`VITE_API_URL`, por defecto puerto 3001).

## Reglas del proyecto

- Todo en español: código, comentarios, commits y respuestas.
- **Nunca subas secretos.** Los `.env` están en `.gitignore`; solo se versiona `.env.example`.
  Revisa `git status` antes de cada commit.
- Commits directos a `main` autorizados por Des, con mensajes en español.
- Antes de cerrar un cambio: `npm test` y `npm run typecheck`.
- Nada contra el Supabase remoto (`supabase db push`, `link`) sin que Des lo pida.
- Este repo es parte de un espacio de trabajo con api, web y bot:
  [AndresBorbor/creacionesgael](https://github.com/AndresBorbor/creacionesgael) explica cómo
  clonar los tres juntos y levantarlos con `npm run dev`.

## Propias de la web

- Todo lo que empieza con `VITE_` es público en el navegador: ahí nunca van claves.
- Cuida la accesibilidad (etiquetas, foco visible, `prefers-reduced-motion`) y revisa los
  cambios visuales en PC y celular, en modo claro y oscuro.
- Evita transformaciones o `perspective` permanentes en tarjetas y fichas: dejan capas
  aparte y los iconos se ven pixelados (las animaciones de entrada usan fill `backwards`).
- Pruebas con Vitest + Testing Library en `tests/`; además `npm run build`.
- Rutas: `/producto/<id>` (los enlaces viejos `?producto=` siguen sirviendo), `/privacidad`
  y `/terminos`. `npm run build` corre `scripts/prerender.mjs` (páginas estáticas con Open
  Graph y JSON-LD, `sitemap.xml`, `robots.txt`); la lógica está en `scripts/seo.mjs` y se
  prueba en `tests/seo.test.mjs`. Los textos del sitio viven en `src/sitio.ts` y se repiten
  en `scripts/seo.mjs`: si cambias uno, cambia el otro.
- Si cambian Privacidad o Términos (`src/components/PaginaLegal.tsx`), actualiza
  `legalActualizado` en `src/sitio.ts`.
- Cabeceras de seguridad en dos lugares que deben coincidir: `vercel.json` y
  `docker/cabeceras.inc.template`.
