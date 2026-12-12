import { useCallback, useRef, useState } from "react";

const CLAVE = "cg-favoritos";

function leer(): string[] {
  try {
    const datos: unknown = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
    return Array.isArray(datos) ? datos.filter((x): x is string => typeof x === "string").slice(0, 100) : [];
  } catch {
    return [];
  }
}

function guardar(ids: string[]) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(ids));
  } catch {
    // sin almacenamiento: los favoritos duran solo esta visita
  }
}

// Favoritos guardados solo en este navegador (no hace falta cuenta)
export function useFavoritos() {
  const [ids, setIds] = useState<string[]>(leer);
  const actual = useRef(ids);
  actual.current = ids;

  const cambiar = useCallback((nuevos: string[]) => {
    actual.current = nuevos;
    guardar(nuevos);
    setIds(nuevos);
  }, []);

  // Devuelve true si lo agregó, false si lo quitó
  const alternar = useCallback(
    (id: string) => {
      const agregado = !actual.current.includes(id);
      cambiar(agregado ? [...actual.current, id] : actual.current.filter((x) => x !== id));
      return agregado;
    },
    [cambiar],
  );

  const quitarVarios = useCallback(
    (quitar: string[]) => cambiar(actual.current.filter((x) => !quitar.includes(x))),
    [cambiar],
  );

  const esFavorito = useCallback((id: string) => ids.includes(id), [ids]);

  return { ids, esFavorito, alternar, quitarVarios };
}
