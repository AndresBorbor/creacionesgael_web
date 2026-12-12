import type { Categoria } from "../types";

interface Props {
  categorias: Categoria[];
  categoria: string;
  busqueda: string;
  onCategoria: (slug: string) => void;
  onBusqueda: (texto: string) => void;
}

export function Filtros({ categorias, categoria, busqueda, onCategoria, onBusqueda }: Props) {
  return (
    <section className="filtros" aria-label="Filtros del catálogo">
      <label className="buscador">
        <span className="solo-lectores">Buscar productos</span>
        <input
          type="search"
          placeholder="Buscar: flores, cumpleaños, cajas…"
          value={busqueda}
          maxLength={80}
          onChange={(e) => onBusqueda(e.target.value)}
        />
      </label>
      <div className="chips" role="group" aria-label="Categorías">
        <button type="button" className="chip" aria-pressed={categoria === ""} onClick={() => onCategoria("")}>
          Todo
        </button>
        {categorias.map((c) => (
          <button
            key={c.id}
            type="button"
            className="chip"
            aria-pressed={categoria === c.slug}
            onClick={() => onCategoria(c.slug)}
          >
            {c.nombre}
          </button>
        ))}
      </div>
    </section>
  );
}
