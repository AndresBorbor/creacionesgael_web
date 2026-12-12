import { useCallback, useEffect, useState } from "react";

export type Tema = "claro" | "oscuro";

const CLAVE = "cg-tema";
const consulta = "(prefers-color-scheme: dark)";

export function leerTemaGuardado(): Tema | null {
  try {
    const t = localStorage.getItem(CLAVE);
    return t === "claro" || t === "oscuro" ? t : null;
  } catch {
    return null;
  }
}

// Pone el tema elegido en <html>; sin elección, el CSS sigue al equipo
export function aplicarTema(tema: Tema | null, oscuro: boolean) {
  const raiz = document.documentElement;
  if (tema) raiz.dataset.tema = tema;
  else delete raiz.dataset.tema;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", oscuro ? "#2b1f24" : "#fbeff2");
}

// Sigue el modo claro u oscuro del equipo hasta que la persona elige a mano
export function useTema() {
  const [elegido, setElegido] = useState<Tema | null>(leerTemaGuardado);
  const [equipoOscuro, setEquipoOscuro] = useState(() => window.matchMedia?.(consulta).matches ?? false);

  useEffect(() => {
    const mq = window.matchMedia?.(consulta);
    if (!mq) return;
    const alCambiar = () => setEquipoOscuro(mq.matches);
    mq.addEventListener("change", alCambiar);
    return () => mq.removeEventListener("change", alCambiar);
  }, []);

  const oscuro = elegido ? elegido === "oscuro" : equipoOscuro;

  useEffect(() => aplicarTema(elegido, oscuro), [elegido, oscuro]);

  const alternar = useCallback(() => {
    const nuevo: Tema = oscuro ? "claro" : "oscuro";
    try {
      localStorage.setItem(CLAVE, nuevo);
    } catch {
      // sin almacenamiento: el cambio dura solo esta visita
    }
    setElegido(nuevo);
  }, [oscuro]);

  return { oscuro, alternar };
}
