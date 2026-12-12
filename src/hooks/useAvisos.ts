import { useCallback, useRef, useState } from "react";

export interface Aviso {
  id: number;
  texto: string;
  detalle?: string;
  saliendo?: boolean;
}

// Mensajes cortos que aparecen abajo y se van solos
export function useAvisos(duracionMs = 3200) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const siguiente = useRef(1);

  const avisar = useCallback(
    (texto: string, detalle?: string) => {
      const id = siguiente.current++;
      setAvisos((a) => [...a.slice(-2), { id, texto, detalle }]);
      setTimeout(() => setAvisos((a) => a.map((x) => (x.id === id ? { ...x, saliendo: true } : x))), duracionMs);
      setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), duracionMs + 300);
    },
    [duracionMs],
  );

  return { avisos, avisar };
}
