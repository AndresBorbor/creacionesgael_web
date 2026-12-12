// El producto abierto vive en la dirección (?producto=id) para poder compartirlo
// y para que el botón "atrás" del teléfono cierre la ficha.

const CLAVE = "producto";

export function productoEnRuta(): string | null {
  return new URLSearchParams(window.location.search).get(CLAVE);
}

export function enlaceProducto(id: string): string {
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set(CLAVE, id);
  return url.toString();
}

export function abrirEnRuta(id: string) {
  window.history.pushState({ producto: id }, "", enlaceProducto(id));
}

export function quitarDeRuta() {
  const url = new URL(window.location.href);
  url.searchParams.delete(CLAVE);
  window.history.replaceState(null, "", url.toString());
}
