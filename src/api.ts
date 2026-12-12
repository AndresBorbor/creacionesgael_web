import type { Categoria, Pagina, Producto } from "./types";

const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:3001").replace(/\/$/, "");

export class ErrorApi extends Error {
  constructor(
    mensaje: string,
    readonly estado?: number,
  ) {
    super(mensaje);
  }
}

async function pedir<T>(ruta: string, signal?: AbortSignal): Promise<T> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, { signal, headers: { Accept: "application/json" } });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ErrorApi("No pudimos conectar con la tienda. Revisa tu conexión.");
  }
  if (!respuesta.ok) {
    throw new ErrorApi(
      respuesta.status === 404 ? "No encontramos lo que buscabas." : "Algo salió mal. Intenta de nuevo.",
      respuesta.status,
    );
  }
  return (await respuesta.json()) as T;
}

export interface FiltroProductos {
  categoria?: string;
  q?: string;
  pagina?: number;
  limite?: number;
}

export function obtenerProductos(filtro: FiltroProductos, signal?: AbortSignal) {
  const params = new URLSearchParams();
  if (filtro.categoria) params.set("categoria", filtro.categoria);
  if (filtro.q?.trim()) params.set("q", filtro.q.trim());
  params.set("pagina", String(filtro.pagina ?? 1));
  params.set("limite", String(filtro.limite ?? 12));
  return pedir<Pagina<Producto>>(`/api/productos?${params}`, signal);
}

export function obtenerProducto(id: string, signal?: AbortSignal) {
  return pedir<Producto>(`/api/productos/${encodeURIComponent(id)}`, signal);
}

export function obtenerCategorias(signal?: AbortSignal) {
  return pedir<Categoria[]>("/api/categorias", signal);
}
