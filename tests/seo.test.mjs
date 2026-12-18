import { describe, expect, it } from "vitest";
import {
  armarPagina,
  cuerpoProducto,
  escaparHtml,
  etiquetasHead,
  imagenParaCompartir,
  jsonEnScript,
  jsonLdProducto,
  jsonLdTienda,
  normalizarUrl,
  resumir,
  robotsTxt,
  sitemapXml,
} from "../scripts/seo.mjs";

const producto = {
  id: "id-1",
  nombre: 'Flor "rosa" <grande>',
  descripcion: "Flor decorativa de fomix",
  precio: 2.5,
  stock: 4,
  destacado: false,
  categoria: { id: "c1", nombre: "Flores", slug: "flores" },
  imagenes: [
    { id: "i2", url: "https://x.supabase.co/flor-2.jpg", orden: 1, es_principal: false },
    { id: "i1", url: "https://x.supabase.co/flor-1.jpg", orden: 0, es_principal: true },
  ],
  imagen_principal: "https://x.supabase.co/flor-1.jpg",
  creado_en: "2026-12-01T10:00:00Z",
};
const sitio = "https://creacionesgael.ec";

const plantilla = `<!doctype html><html lang="es"><head>
<meta name="description" content="vieja" />
<title>Vieja</title>
</head><body><div id="root"></div></body></html>`;

describe("seo: utilidades", () => {
  it("escapa HTML", () => {
    expect(escaparHtml(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
  });

  it("el JSON-LD no puede cerrar la etiqueta <script>", () => {
    expect(jsonEnScript({ n: "</script><script>alert(1)</script>" })).not.toContain("</script>");
  });

  it("resume sin cortar palabras", () => {
    const r = resumir("palabra ".repeat(40), 50);
    expect(r.length).toBeLessThanOrEqual(50);
    expect(r.endsWith("palabra…")).toBe(true);
    expect(resumir("corto")).toBe("corto");
  });

  it("para compartir usa la foto si es jpg/png/webp, y la de la tienda si es SVG o no hay", () => {
    expect(imagenParaCompartir("https://x.co/a/flor.JPG?v=1")).toBe("https://x.co/a/flor.JPG?v=1");
    expect(imagenParaCompartir("https://x.co/a/flor.webp")).toBe("https://x.co/a/flor.webp");
    expect(imagenParaCompartir("http://127.0.0.1:54321/ejemplo/01-0.svg")).toBe("/og-portada.jpg");
    expect(imagenParaCompartir(null)).toBe("/og-portada.jpg");
  });

  it("quita la barra final del dominio", () => {
    expect(normalizarUrl("https://a.ec/ ")).toBe("https://a.ec");
    expect(normalizarUrl(undefined)).toBe("");
  });
});

describe("seo: datos estructurados", () => {
  it("producto con oferta en USD, foto principal primero y URL", () => {
    const ld = jsonLdProducto(producto, sitio);
    expect(ld["@type"]).toBe("Product");
    expect(ld.image[0]).toBe("https://x.supabase.co/flor-1.jpg");
    expect(ld.offers).toMatchObject({
      price: "2.50",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${sitio}/producto/id-1`,
    });
  });

  it("disponibilidad según el stock", () => {
    expect(jsonLdProducto({ ...producto, stock: 0 }, sitio).offers.availability).toBe("https://schema.org/OutOfStock");
    expect(jsonLdProducto({ ...producto, stock: null }, sitio).offers.availability).toBe("https://schema.org/MadeToOrder");
  });

  it("sin dominio no inventa URLs", () => {
    expect(jsonLdProducto(producto, "").url).toBeUndefined();
    expect(jsonLdTienda("")).toHaveLength(1);
    expect(jsonLdTienda(sitio)).toHaveLength(2);
  });
});

describe("seo: páginas", () => {
  it("etiquetas con dominio: canónica, Open Graph absolutas y verificación de Google", () => {
    const head = etiquetasHead({
      titulo: "T",
      descripcion: "D",
      ruta: "/producto/id-1",
      imagen: "/og-portada.png",
      sitioUrl: sitio,
      verificacionGoogle: "abc",
    });
    expect(head).toContain(`<link rel="canonical" href="${sitio}/producto/id-1" />`);
    expect(head).toContain(`<meta property="og:image" content="${sitio}/og-portada.png" />`);
    expect(head).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(head).toContain('<meta name="google-site-verification" content="abc" />');
  });

  it("etiquetas sin dominio: sin canónica ni imágenes relativas", () => {
    const head = etiquetasHead({ titulo: "T", descripcion: "D", ruta: "/", imagen: "/og-portada.png", sitioUrl: "" });
    expect(head).not.toContain("canonical");
    expect(head).not.toContain("og:image");
    expect(head).toContain('<meta name="twitter:card" content="summary" />');
  });

  it("arma la página: título, descripción, head y noscript escapados", () => {
    const html = armarPagina(plantilla, {
      titulo: 'Flor "rosa"',
      descripcion: "<b>desc</b>",
      head: '<meta property="og:title" content="x" />',
      noscript: cuerpoProducto(producto),
    });
    expect(html).toContain("<title>Flor &quot;rosa&quot;</title>");
    expect(html).toContain('<meta name="description" content="&lt;b&gt;desc&lt;/b&gt;" />');
    expect(html).not.toContain("vieja");
    expect(html).toContain('<meta property="og:title" content="x" />\n  </head>');
    expect(html).toContain("<noscript><article><h1>Flor &quot;rosa&quot; &lt;grande&gt;</h1>");
  });

  it("sitemap y robots", () => {
    const xml = sitemapXml(sitio, [{ ruta: "/", lastmod: "2026-12-18", prioridad: "1.0" }, { ruta: "/producto/id-1" }]);
    expect(xml).toContain(`<url><loc>${sitio}/</loc><lastmod>2026-12-18</lastmod><priority>1.0</priority></url>`);
    expect(xml).toContain(`<url><loc>${sitio}/producto/id-1</loc></url>`);
    expect(robotsTxt(sitio)).toContain(`Sitemap: ${sitio}/sitemap.xml`);
    expect(robotsTxt("")).not.toContain("Sitemap");
  });
});
