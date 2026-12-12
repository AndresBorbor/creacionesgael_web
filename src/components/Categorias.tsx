import type { Categoria } from "../types";

const COLORES = ["#FF7A9C", "#FFB703", "#5CC8E8", "#3BB273", "#A68BFF", "#FF9F43"];

interface Props {
  categorias: Categoria[];
  activa: string;
  onCambiar: (slug: string) => void;
}

export function Categorias({ categorias, activa, onCambiar }: Props) {
  const elegir = (slug: string, boton: HTMLButtonElement) => {
    onCambiar(slug);
    boton.scrollIntoView?.({ block: "nearest", inline: "center" });
  };
  return (
    <div className="chips" role="group" aria-label="Categorías">
      <button type="button" className="chip" aria-pressed={activa === ""} onClick={(e) => elegir("", e.currentTarget)}>
        <i style={{ ["--c" as string]: COLORES[0] }} />
        Todo
      </button>
      {categorias.map((c, i) => (
        <button
          key={c.id}
          type="button"
          className="chip"
          aria-pressed={activa === c.slug}
          onClick={(e) => elegir(c.slug, e.currentTarget)}
        >
          <i style={{ ["--c" as string]: COLORES[(i + 1) % COLORES.length] }} />
          {c.nombre}
        </button>
      ))}
    </div>
  );
}
