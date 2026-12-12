import { useEffect, useState } from "react";

const consulta = "(prefers-reduced-motion: reduce)";

// true cuando la persona pidió menos animaciones en su sistema
export function useMovimientoReducido(): boolean {
  const [reducido, setReducido] = useState(() => window.matchMedia?.(consulta).matches ?? false);
  useEffect(() => {
    const mq = window.matchMedia?.(consulta);
    if (!mq) return;
    const alCambiar = () => setReducido(mq.matches);
    mq.addEventListener("change", alCambiar);
    return () => mq.removeEventListener("change", alCambiar);
  }, []);
  return reducido;
}
