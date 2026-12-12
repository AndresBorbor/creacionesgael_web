import type { Aviso } from "../hooks/useAvisos";

export function Avisos({ avisos }: { avisos: Aviso[] }) {
  return (
    <div className="tostadas" aria-live="polite">
      {avisos.map((a) => (
        <div key={a.id} className={`tostada clay${a.saliendo ? " fuera" : ""}`}>
          {a.texto}
          {a.detalle && <small>{a.detalle}</small>}
        </div>
      ))}
    </div>
  );
}
