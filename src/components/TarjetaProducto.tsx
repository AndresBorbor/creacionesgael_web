import { useRef, useState, type PointerEvent } from "react";
import { formatearPrecio } from "../formato";
import { useMovimientoReducido } from "../hooks/useMovimientoReducido";
import type { Producto } from "../types";
import { IconoCorazon } from "./Iconos";
import { ImagenProducto } from "./Imagen";

interface Props {
  producto: Producto;
  indice: number;
  favorito: boolean;
  onVer: (producto: Producto, desde: HTMLElement) => void;
  onFavorito: (producto: Producto) => void;
}

const COLORES_CHISPA = ["#FF5C8A", "#FFC93C", "#5CC8E8", "#A68BFF"];

export function TarjetaProducto({ producto, indice, favorito, onVer, onFavorito }: Props) {
  const cuerpo = useRef<HTMLDivElement>(null);
  const reducido = useMovimientoReducido();
  const [chispas, setChispas] = useState(0);

  // Se inclina un poco hacia el ratón
  const inclinar = (e: PointerEvent<HTMLElement>) => {
    if (reducido || e.pointerType !== "mouse" || !cuerpo.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    cuerpo.current.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
    cuerpo.current.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 10}deg`);
  };
  const enderezar = () => {
    cuerpo.current?.style.removeProperty("--rx");
    cuerpo.current?.style.removeProperty("--ry");
  };

  return (
    <article
      className="tarjeta"
      style={{ ["--i" as string]: Math.min(indice, 11) }}
      onPointerMove={inclinar}
      onPointerLeave={enderezar}
    >
      {producto.destacado && <span className="sello">Destacado</span>}
      <button
        type="button"
        className="corazon"
        aria-pressed={favorito}
        aria-label={`${favorito ? "Quitar de" : "Guardar en"} favoritos: ${producto.nombre}`}
        onClick={() => {
          if (!favorito && !reducido) setChispas((n) => n + 1);
          onFavorito(producto);
        }}
      >
        <IconoCorazon />
        {chispas > 0 &&
          COLORES_CHISPA.concat(COLORES_CHISPA).map((c, i) => (
            <span
              key={`${chispas}-${i}`}
              className="chispa"
              aria-hidden="true"
              style={{
                background: c,
                ["--x" as string]: `${Math.cos((i * Math.PI) / 4) * 30}px`,
                ["--y" as string]: `${Math.sin((i * Math.PI) / 4) * 30}px`,
              }}
            />
          ))}
      </button>
      <div className="cuerpo" ref={cuerpo}>
        <button type="button" className="ver" onClick={(e) => onVer(producto, e.currentTarget)}>
          <span className="marco">
            <ImagenProducto className="foto" url={producto.imagen_principal} alt={producto.nombre} />
          </span>
          <span className="datos">
            {producto.categoria && <span className="cat">{producto.categoria.nombre}</span>}
            <span className="nombre">{producto.nombre}</span>
            <span className="desc">{producto.descripcion}</span>
            <span className="precio">{formatearPrecio(producto.precio)}</span>
          </span>
        </button>
      </div>
    </article>
  );
}
