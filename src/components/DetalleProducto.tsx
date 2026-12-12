import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { enlaceWhatsApp, formatearPrecio } from "../formato";
import { useMovimientoReducido } from "../hooks/useMovimientoReducido";
import { enlaceProducto } from "../ruta";
import type { Producto } from "../types";
import { IconoCerrar, IconoCorazon, IconoEnlace, IconoWhatsApp } from "./Iconos";
import { ImagenProducto } from "./Imagen";

interface Props {
  producto: Producto;
  numeroWhatsApp?: string;
  favorito: boolean;
  onFavorito: (producto: Producto) => void;
  onAvisar: (texto: string, detalle?: string) => void;
  onCerrar: () => void;
}

const ENFOCABLES = 'button:not([disabled]), a[href], input, [tabindex]:not([tabindex="-1"])';

export function DetalleProducto({ producto, numeroWhatsApp, favorito, onFavorito, onAvisar, onCerrar }: Props) {
  const reducido = useMovimientoReducido();
  const ficha = useRef<HTMLDivElement>(null);
  const cerrarRef = useRef<HTMLButtonElement>(null);
  const [foto, setFoto] = useState(producto.imagen_principal);
  const [cantidad, setCantidad] = useState(1);
  const [saliendo, setSaliendo] = useState(false);
  const [rebote, setRebote] = useState(0);

  const fotos = producto.imagenes;
  const enlace = numeroWhatsApp
    ? enlaceWhatsApp(numeroWhatsApp, { ...producto, cantidad, enlace: enlaceProducto(producto.id) })
    : null;

  useEffect(() => setFoto(producto.imagen_principal), [producto]);

  // Al abrir: foco en "Cerrar" y la página de atrás no se desplaza.
  // Al cerrar: el foco vuelve a donde estaba.
  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    const desborde = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cerrarRef.current?.focus();
    return () => {
      document.body.style.overflow = desborde;
      antes?.focus?.({ preventScroll: true });
    };
  }, []);

  const cerrar = useCallback(() => {
    if (reducido) return onCerrar();
    setSaliendo(true);
    setTimeout(onCerrar, 220);
  }, [onCerrar, reducido]);

  const teclas = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      cerrar();
      return;
    }
    if (e.key !== "Tab" || !ficha.current) return;
    const lista = [...ficha.current.querySelectorAll<HTMLElement>(ENFOCABLES)];
    const primero = lista[0];
    const ultimo = lista[lista.length - 1];
    if (e.shiftKey && document.activeElement === primero) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primero.focus();
    }
  };

  const cambiarCantidad = (paso: number) => {
    setCantidad((n) => Math.min(50, Math.max(1, n + paso)));
    setRebote((n) => n + 1);
  };

  const copiar = async () => {
    const url = enlaceProducto(producto.id);
    try {
      await navigator.clipboard.writeText(url);
      onAvisar("Enlace copiado", "Compártelo para mostrar este producto.");
    } catch {
      onAvisar("No se pudo copiar el enlace", url);
    }
  };

  const disponible =
    producto.stock === null ? null : producto.stock > 0 ? `Disponibles: ${producto.stock}` : "Agotado por ahora, se hace bajo pedido";

  return (
    <div
      className={`velo${saliendo ? " cerrando" : ""}`}
      onClick={(e) => e.target === e.currentTarget && cerrar()}
      onKeyDown={teclas}
    >
      <div ref={ficha} className="ficha clay" role="dialog" aria-modal="true" aria-labelledby="detalle-titulo">
        <button ref={cerrarRef} type="button" className="btn btn--icono cerrar" onClick={cerrar} aria-label="Cerrar">
          <IconoCerrar />
        </button>
        <div className="fotos">
          <span className="marco" key={foto ?? "sin-foto"}>
            <ImagenProducto className="foto" url={foto} alt={producto.nombre} />
          </span>
          {fotos.length > 1 && (
            <div className="miniaturas">
              {fotos.map((f, i) => (
                <button
                  key={f.id}
                  type="button"
                  aria-label={`Ver foto ${i + 1} de ${fotos.length}`}
                  aria-pressed={foto === f.url}
                  onClick={() => setFoto(f.url)}
                >
                  <img src={f.url} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="info">
          {producto.categoria && <span className="pastilla">{producto.categoria.nombre}</span>}
          <h2 id="detalle-titulo">{producto.nombre}</h2>
          <p className="precio">{formatearPrecio(producto.precio)}</p>
          <p className="texto">{producto.descripcion}</p>
          {disponible && (
            <span className="pastilla">
              <i style={{ ["--c" as string]: producto.stock && producto.stock > 0 ? "#3BB273" : "#FFB703" }} />
              {disponible}
            </span>
          )}
          {enlace && (
            <div className="grupo">
              <span className="etq" id="detalle-cantidad">
                Cantidad
              </span>
              <div className="contador" role="group" aria-labelledby="detalle-cantidad">
                <button type="button" className="btn" onClick={() => cambiarCantidad(-1)} aria-label="Quitar uno">
                  −
                </button>
                <output key={rebote} className={rebote ? "salto" : undefined} aria-live="polite">
                  {cantidad}
                </output>
                <button type="button" className="btn" onClick={() => cambiarCantidad(1)} aria-label="Agregar uno">
                  +
                </button>
              </div>
            </div>
          )}
          <div className="botones">
            {enlace && (
              <a className="btn btn--wa" href={enlace} target="_blank" rel="noopener noreferrer">
                <IconoWhatsApp />
                Pedir por WhatsApp
              </a>
            )}
            <button type="button" className="btn" onClick={copiar}>
              <IconoEnlace />
              Copiar enlace
            </button>
            <button
              type="button"
              className="btn corazon-ficha"
              aria-pressed={favorito}
              onClick={() => onFavorito(producto)}
            >
              <IconoCorazon />
              {favorito ? "Guardado" : "Guardar"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
