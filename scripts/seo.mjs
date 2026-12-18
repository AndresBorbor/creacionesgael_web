// Funciones puras para el SEO estático: metadatos, datos estructurados, sitemap y robots.
// Las usa scripts/prerender.mjs y las prueba tests/seo.test.mjs.
// Mantén los textos en sintonía con src/sitio.ts.

export const SITIO = {
  nombre: "Creaciones Gael",
  titulo: "Creaciones Gael · Manualidades en fomix",
  descripcion:
    "Creaciones Gael: manualidades en fomix hechas a mano. Flores, decoración de fiestas, cajas y más.",
  imagen: "/og-portada.jpg",
};

const moneda = new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" });

export function escaparHtml(texto) {
  return String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** JSON seguro dentro de <script>: nada puede cerrar la etiqueta. */
export function jsonEnScript(datos) {
  return JSON.stringify(datos).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

export function resumir(texto, max = 155) {
  const limpio = String(texto).replace(/\s+/g, " ").trim();
  if (limpio.length <= max) return limpio;
  const corte = limpio.slice(0, max - 1);
  const espacio = corte.lastIndexOf(" ");
  return `${(espacio > max * 0.6 ? corte.slice(0, espacio) : corte).replace(/[\s.,;:]+$/, "")}…`;
}

export function rutaProducto(id) {
  return `/producto/${encodeURIComponent(id)}`;
}

export function normalizarUrl(url) {
  return (url ?? "").trim().replace(/\/+$/, "");
}

/**
 * Imagen para la vista previa al compartir. WhatsApp y Facebook no muestran SVG (ni otros
 * formatos raros): en ese caso se usa la imagen general de la tienda.
 */
export function imagenParaCompartir(url) {
  if (!url) return SITIO.imagen;
  const ruta = url.split(/[?#]/)[0].toLowerCase();
  return /\.(jpe?g|png|webp|gif)$/.test(ruta) ? url : SITIO.imagen;
}

function disponibilidad(stock) {
  if (stock === 0) return "https://schema.org/OutOfStock";
  if (stock == null) return "https://schema.org/MadeToOrder";
  return "https://schema.org/InStock";
}

function fotos(producto) {
  const urls = (producto.imagenes ?? [])
    .slice()
    .sort((a, b) => Number(b.es_principal) - Number(a.es_principal) || a.orden - b.orden)
    .map((i) => i.url);
  if (!urls.length && producto.imagen_principal) urls.push(producto.imagen_principal);
  return urls;
}

/** Datos estructurados de un producto (schema.org/Product) para los resultados de Google. */
export function jsonLdProducto(producto, sitioUrl) {
  const url = sitioUrl ? `${sitioUrl}${rutaProducto(producto.id)}` : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: producto.nombre,
    description: producto.descripcion,
    image: fotos(producto),
    sku: producto.id,
    ...(producto.categoria ? { category: producto.categoria.nombre } : {}),
    brand: { "@type": "Brand", name: SITIO.nombre },
    ...(url ? { url } : {}),
    offers: {
      "@type": "Offer",
      price: Number(producto.precio).toFixed(2),
      priceCurrency: "USD",
      availability: disponibilidad(producto.stock),
      itemCondition: "https://schema.org/NewCondition",
      ...(url ? { url } : {}),
      seller: { "@type": "Organization", name: SITIO.nombre },
    },
  };
}

/** Datos estructurados de la tienda y del sitio, para la portada. */
export function jsonLdTienda(sitioUrl) {
  const datos = [
    {
      "@context": "https://schema.org",
      "@type": "Store",
      name: SITIO.nombre,
      description: SITIO.descripcion,
      currenciesAccepted: "USD",
      ...(sitioUrl ? { url: `${sitioUrl}/`, image: `${sitioUrl}${SITIO.imagen}`, logo: `${sitioUrl}/favicon.svg` } : {}),
    },
  ];
  if (sitioUrl) {
    datos.push({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITIO.nombre,
      url: `${sitioUrl}/`,
      inLanguage: "es",
    });
  }
  return datos;
}

/**
 * Etiquetas <head> de una página: canónica, Open Graph (WhatsApp, Facebook),
 * Twitter y JSON-LD. Sin dominio no hay URLs absolutas: se omiten las que las exigen.
 */
export function etiquetasHead({ titulo, descripcion, ruta, imagen, tipo = "website", jsonLd = [], sitioUrl, verificacionGoogle }) {
  const e = escaparHtml;
  const lineas = [];
  const absoluta = (u) => (/^https?:\/\//.test(u) ? u : sitioUrl ? `${sitioUrl}${u}` : null);
  const url = sitioUrl ? `${sitioUrl}${ruta}` : null;
  const foto = imagen ? absoluta(imagen) : null;

  if (url) lineas.push(`<link rel="canonical" href="${e(url)}" />`);
  lineas.push(`<meta property="og:type" content="${e(tipo)}" />`);
  lineas.push(`<meta property="og:site_name" content="${e(SITIO.nombre)}" />`);
  lineas.push(`<meta property="og:locale" content="es_EC" />`);
  lineas.push(`<meta property="og:title" content="${e(titulo)}" />`);
  lineas.push(`<meta property="og:description" content="${e(descripcion)}" />`);
  if (url) lineas.push(`<meta property="og:url" content="${e(url)}" />`);
  if (foto) {
    lineas.push(`<meta property="og:image" content="${e(foto)}" />`);
    lineas.push(`<meta property="og:image:alt" content="${e(titulo)}" />`);
  }
  lineas.push(`<meta name="twitter:card" content="${foto ? "summary_large_image" : "summary"}" />`);
  lineas.push(`<meta name="twitter:title" content="${e(titulo)}" />`);
  lineas.push(`<meta name="twitter:description" content="${e(descripcion)}" />`);
  if (foto) lineas.push(`<meta name="twitter:image" content="${e(foto)}" />`);
  if (verificacionGoogle) lineas.push(`<meta name="google-site-verification" content="${e(verificacionGoogle)}" />`);
  for (const datos of jsonLd) lineas.push(`<script type="application/ld+json">${jsonEnScript(datos)}</script>`);
  return lineas.join("\n    ");
}

/** Contenido para quien no ejecuta JavaScript. React lo ignora (va en <noscript>). */
export function cuerpoProducto(producto) {
  const e = escaparHtml;
  const foto = fotos(producto)[0];
  return [
    `<article>`,
    `<h1>${e(producto.nombre)}</h1>`,
    foto ? `<img src="${e(foto)}" alt="${e(producto.nombre)}" width="600" height="600" />` : "",
    `<p>${e(moneda.format(Number(producto.precio)))}</p>`,
    `<p>${e(producto.descripcion)}</p>`,
    producto.categoria ? `<p>Categoría: ${e(producto.categoria.nombre)}</p>` : "",
    `<p><a href="/">Ver todo el catálogo de ${e(SITIO.nombre)}</a></p>`,
    `</article>`,
  ]
    .filter(Boolean)
    .join("");
}

export function cuerpoPortada(productos) {
  const e = escaparHtml;
  const items = productos
    .map((p) => `<li><a href="${e(rutaProducto(p.id))}">${e(p.nombre)}</a> · ${e(moneda.format(Number(p.precio)))}</li>`)
    .join("");
  return `<h1>${e(SITIO.titulo)}</h1><p>${e(SITIO.descripcion)}</p>${items ? `<ul>${items}</ul>` : ""}`;
}

/** Aplica título, descripción, etiquetas y contenido <noscript> al index.html compilado. */
export function armarPagina(plantilla, { titulo, descripcion, head, noscript }) {
  let html = plantilla
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escaparHtml(titulo)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${escaparHtml(descripcion)}" />`)
    .replace("</head>", `    ${head}\n  </head>`);
  if (noscript) html = html.replace('<div id="root"></div>', `<div id="root"></div>\n    <noscript>${noscript}</noscript>`);
  return html;
}

export function sitemapXml(sitioUrl, entradas) {
  const e = escaparHtml;
  const urls = entradas
    .map(
      ({ ruta, lastmod, prioridad }) =>
        `  <url><loc>${e(`${sitioUrl}${ruta}`)}</loc>${lastmod ? `<lastmod>${e(lastmod)}</lastmod>` : ""}${
          prioridad ? `<priority>${prioridad}</priority>` : ""
        }</url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt(sitioUrl) {
  return ["User-agent: *", "Allow: /", ...(sitioUrl ? ["", `Sitemap: ${sitioUrl}/sitemap.xml`] : []), ""].join("\n");
}

export function tituloProducto(p) {
  return `${p.nombre} · ${moneda.format(Number(p.precio))} · ${SITIO.nombre}`;
}
