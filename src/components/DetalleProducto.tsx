import { useEffect, useRef, useState } from "react";
import { enlaceWhatsApp, formatearPrecio } from "../formato";
import type { Producto } from "../types";
import { ImagenProducto } from "./Imagen";

interface Props {
  producto: Producto;
  numeroWhatsApp?: string;
  onCerrar: () => void;
}

export function DetalleProducto({ producto, numeroWhatsApp, onCerrar }: Props) {
  const fotos = producto.imagenes.length > 0 ? producto.imagenes : [];
  const [foto, setFoto] = useState(producto.imagen_principal);
  const cerrarRef = useRef<HTMLButtonElement>(null);
  const enlace = numeroWhatsApp ? enlaceWhatsApp(numeroWhatsApp, producto) : null;

  useEffect(() => {
    cerrarRef.current?.focus();
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
    };
    document.addEventListener("keydown", alTeclear);
    return () => document.removeEventListener("keydown", alTeclear);
  }, [onCerrar]);

  return (
    <div className="fondo" onClick={onCerrar}>
      <div
        className="detalle"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detalle-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <button ref={cerrarRef} type="button" className="detalle__cerrar" onClick={onCerrar} aria-label="Cerrar">
          ×
        </button>
        <div className="detalle__fotos">
          <ImagenProducto className="detalle__foto" url={foto} alt={producto.nombre} />
          {fotos.length > 1 && (
            <div className="miniaturas">
              {fotos.map((f, i) => (
                <button
                  key={f.id}
                  type="button"
                  aria-label={`Ver foto ${i + 1}`}
                  aria-pressed={foto === f.url}
                  onClick={() => setFoto(f.url)}
                >
                  <img src={f.url} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="detalle__info">
          {producto.categoria && <p className="tarjeta__categoria">{producto.categoria.nombre}</p>}
          <h2 id="detalle-titulo">{producto.nombre}</h2>
          <p className="precio precio--grande">{formatearPrecio(producto.precio)}</p>
          <p className="detalle__descripcion">{producto.descripcion}</p>
          {producto.stock !== null && (
            <p className="stock">
              {producto.stock > 0 ? `Disponibles: ${producto.stock}` : "Agotado por ahora, se hace bajo pedido"}
            </p>
          )}
          {enlace && (
            <a className="boton-whatsapp" href={enlace} target="_blank" rel="noopener noreferrer">
              Pedir por WhatsApp
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
