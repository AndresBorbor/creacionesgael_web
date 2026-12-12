import { formatearPrecio } from "../formato";
import type { Producto } from "../types";
import { ImagenProducto } from "./Imagen";

interface Props {
  producto: Producto;
  onVer: (producto: Producto) => void;
}

export function TarjetaProducto({ producto, onVer }: Props) {
  return (
    <article className="tarjeta">
      <button type="button" className="tarjeta__boton" onClick={() => onVer(producto)}>
        <ImagenProducto className="tarjeta__foto" url={producto.imagen_principal} alt={producto.nombre} />
        {producto.destacado && <span className="etiqueta">Destacado</span>}
        <div className="tarjeta__cuerpo">
          {producto.categoria && <p className="tarjeta__categoria">{producto.categoria.nombre}</p>}
          <h2 className="tarjeta__nombre">{producto.nombre}</h2>
          <p className="tarjeta__descripcion">{producto.descripcion}</p>
          <p className="precio">{formatearPrecio(producto.precio)}</p>
        </div>
      </button>
    </article>
  );
}
