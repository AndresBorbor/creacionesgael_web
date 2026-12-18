// El producto abierto vive en la dirección (/producto/<id>) para poder compartirlo, para
// que Google y WhatsApp lean su página pre-renderizada (scripts/prerender.mjs) y para que
// el botón "atrás" del teléfono cierre la ficha.
// Los enlaces antiguos (/?producto=<id>) siguen funcionando.

const CLAVE = "producto";
const PREFIJO = "/producto/";

/** Páginas aparte del catálogo. */
export type PaginaLegal = "privacidad" | "terminos";

export function rutaProducto(id: string): string {
  return `${PREFIJO}${encodeURIComponent(id)}`;
}

export function productoEnRuta(): string | null {
  const { pathname, search } = window.location;
  if (pathname.startsWith(PREFIJO)) {
    const id = pathname.slice(PREFIJO.length).replace(/\/+$/, "");
    if (id && !id.includes("/")) return decodeURIComponent(id);
  }
  return new URLSearchParams(search).get(CLAVE);
}

export function enlaceProducto(id: string): string {
  return `${window.location.origin}${rutaProducto(id)}`;
}

export function abrirEnRuta(id: string) {
  window.history.pushState({ producto: id }, "", rutaProducto(id));
}

/** Vuelve al catálogo sin agregar una entrada al historial. */
export function quitarDeRuta() {
  const url = new URL(window.location.href);
  if (url.pathname.startsWith(PREFIJO)) url.pathname = "/";
  url.searchParams.delete(CLAVE);
  url.hash = "";
  window.history.replaceState(null, "", url.toString());
}

export function paginaLegalEnRuta(): PaginaLegal | null {
  const ruta = window.location.pathname.replace(/\/+$/, "");
  if (ruta === "/privacidad") return "privacidad";
  if (ruta === "/terminos") return "terminos";
  return null;
}
