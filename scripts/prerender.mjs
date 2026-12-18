// Después de `vite build`: genera páginas HTML estáticas para buscadores y vistas previas.
//
//   dist/index.html                 portada con Open Graph y datos de la tienda (JSON-LD)
//   dist/producto/<id>/index.html   una por producto activo: título, foto, precio, JSON-LD
//   dist/privacidad/, dist/terminos/
//   dist/sitemap.xml, dist/robots.txt
//
// WhatsApp y Facebook no ejecutan JavaScript: sin esto, un enlace compartido no muestra la
// foto ni el precio del producto. La web (React) se monta igual encima de cada página.
//
// Variables: VITE_SITE_URL (dominio público; sin él no hay canónicas, og:url ni sitemap),
// PRERENDER_API_URL o VITE_API_URL (de dónde leer los productos),
// GOOGLE_SITE_VERIFICATION (opcional, Search Console),
// PRERENDER_ESTRICTO=1 (falla el build si la API no responde; recomendado en producción).
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import {
  SITIO,
  armarPagina,
  cuerpoPortada,
  cuerpoProducto,
  etiquetasHead,
  imagenParaCompartir,
  jsonLdProducto,
  jsonLdTienda,
  normalizarUrl,
  resumir,
  robotsTxt,
  rutaProducto,
  sitemapXml,
  tituloProducto,
} from "./seo.mjs";

const dist = join(import.meta.dirname, "..", "dist");
const sitioUrl = normalizarUrl(process.env.VITE_SITE_URL);
const apiUrl = normalizarUrl(process.env.PRERENDER_API_URL || process.env.VITE_API_URL || "http://localhost:3001");
const verificacionGoogle = process.env.GOOGLE_SITE_VERIFICATION ?? "";
const estricto = process.env.PRERENDER_ESTRICTO === "1";

async function escribir(ruta, contenido) {
  const archivo = join(dist, ruta);
  await mkdir(dirname(archivo), { recursive: true });
  await writeFile(archivo, contenido);
}

async function leerProductos() {
  const productos = [];
  for (let pagina = 1; pagina <= 200; pagina++) {
    const res = await fetch(`${apiUrl}/api/productos?pagina=${pagina}&limite=50`, {
      signal: AbortSignal.timeout(10_000),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`la API respondió ${res.status}`);
    const datos = await res.json();
    productos.push(...datos.datos);
    if (productos.length >= datos.total || datos.datos.length === 0) break;
  }
  return productos;
}

const plantilla = await readFile(join(dist, "index.html"), "utf8");
const comun = { sitioUrl, verificacionGoogle };

let productos = [];
try {
  productos = await leerProductos();
} catch (e) {
  const mensaje = `No pude leer los productos de ${apiUrl} (${e.message ?? e}).`;
  if (estricto) {
    console.error(`✘ ${mensaje}`);
    process.exit(1);
  }
  console.warn(`⚠ ${mensaje} Solo se generan la portada y las páginas legales.`);
}
if (!sitioUrl) console.warn("⚠ Sin VITE_SITE_URL: no se generan URL canónicas, og:url ni sitemap.xml.");

// Portada
await escribir(
  "index.html",
  armarPagina(plantilla, {
    titulo: SITIO.titulo,
    descripcion: SITIO.descripcion,
    head: etiquetasHead({ ...comun, titulo: SITIO.titulo, descripcion: SITIO.descripcion, ruta: "/", imagen: SITIO.imagen, jsonLd: jsonLdTienda(sitioUrl) }),
    noscript: cuerpoPortada(productos),
  }),
);

// Productos
for (const p of productos) {
  const titulo = tituloProducto(p);
  const descripcion = resumir(p.descripcion);
  await escribir(
    join(rutaProducto(p.id), "index.html"),
    armarPagina(plantilla, {
      titulo,
      descripcion,
      head: etiquetasHead({
        ...comun,
        titulo,
        descripcion,
        ruta: rutaProducto(p.id),
        imagen: imagenParaCompartir(p.imagen_principal),
        tipo: "product",
        jsonLd: [jsonLdProducto(p, sitioUrl)],
      }),
      noscript: cuerpoProducto(p),
    }),
  );
}

// Páginas legales (el contenido lo pinta React)
const legales = [
  { ruta: "/privacidad", titulo: `Política de privacidad · ${SITIO.nombre}`, descripcion: `Cómo ${SITIO.nombre} cuida tus datos personales.` },
  { ruta: "/terminos", titulo: `Términos y condiciones · ${SITIO.nombre}`, descripcion: `Condiciones de compra y propiedad intelectual de ${SITIO.nombre}.` },
];
for (const l of legales) {
  await escribir(
    join(l.ruta, "index.html"),
    armarPagina(plantilla, { titulo: l.titulo, descripcion: l.descripcion, head: etiquetasHead({ ...comun, ...l, imagen: SITIO.imagen }) }),
  );
}

// robots.txt y sitemap.xml
await escribir("robots.txt", robotsTxt(sitioUrl));
if (sitioUrl) {
  const hoy = new Date().toISOString().slice(0, 10);
  await escribir(
    "sitemap.xml",
    sitemapXml(sitioUrl, [
      { ruta: "/", lastmod: hoy, prioridad: "1.0" },
      ...productos.map((p) => ({ ruta: rutaProducto(p.id), lastmod: p.creado_en?.slice(0, 10), prioridad: "0.8" })),
      ...legales.map((l) => ({ ruta: l.ruta, prioridad: "0.2" })),
    ]),
  );
}

console.log(`✔ SEO: portada, ${productos.length} producto(s), 2 páginas legales, robots.txt${sitioUrl ? " y sitemap.xml" : ""}`);
