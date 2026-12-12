import { useCallback, useRef, useState } from "react";

export interface Aviso {
  id: number;
  texto: string;
  detalle?: string;
  saliendo?: boolean;
}

// Mensajes cortos que se van solos (abajo en el celular, arriba a la derecha en escritorio).
// Con detalle duran más, para que dé tiempo a leer las dos líneas.
export function useAvisos(duracionBaseMs = 3200, duracionConDetalleMs = 5000) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const siguiente = useRef(1);

  const avisar = useCallback(
    (texto: string, detalle?: string) => {
      const id = siguiente.current++;
      const duracionMs = detalle ? duracionConDetalleMs : duracionBaseMs;
      setAvisos((a) => [...a.slice(-2), { id, texto, detalle }]);
      setTimeout(() => setAvisos((a) => a.map((x) => (x.id === id ? { ...x, saliendo: true } : x))), duracionMs);
      setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), duracionMs + 300);
    },
    [duracionBaseMs, duracionConDetalleMs],
  );

  return { avisos, avisar };
}
