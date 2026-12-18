import { useEffect } from "react";
import { formatearPrecio } from "../formato";
import { rutaProducto } from "../ruta";
import { SITIO, resumir } from "../sitio";
import type { Producto } from "../types";

function fijarMeta(selector: string, crear: () => HTMLElement, atributo: string, valor: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) {
    el = crear();
    document.head.appendChild(el);
  }
  el.setAttribute(atributo, valor);
}

/**
 * Título, descripción y URL canónica según lo que se ve. Google ejecuta el JavaScript
 * y lee estos valores; los robots que no lo ejecutan (WhatsApp, Facebook) leen las
 * páginas pre-renderizadas.
 */
export function useMetadatos(producto: Producto | null, titulo?: string) {
  useEffect(() => {
    const t = producto ? `${producto.nombre} · ${formatearPrecio(producto.precio)} · ${SITIO.nombre}` : (titulo ?? SITIO.titulo);
    const d = producto ? resumir(producto.descripcion) : SITIO.descripcion;
    // Sin producto: el catálogo es "/"; las páginas legales usan su propia ruta
    const ruta = producto ? rutaProducto(producto.id) : titulo ? window.location.pathname.replace(/\/+$/, "") : "/";
    document.title = t;
    fijarMeta('meta[name="description"]', () => Object.assign(document.createElement("meta"), { name: "description" }), "content", d);
    if (SITIO.url) {
      fijarMeta('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" }), "href", `${SITIO.url}${ruta}`);
    }
  }, [producto, titulo]);
}
