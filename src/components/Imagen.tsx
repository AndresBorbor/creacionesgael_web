import { useState } from "react";
import { Dibujo } from "./Dibujos";

interface Props {
  url: string | null;
  alt: string;
  className?: string;
}

// Foto del producto. Si no tiene, o la foto no carga, muestra una flor de fomix.
export function ImagenProducto({ url, alt, className = "" }: Props) {
  const [fallo, setFallo] = useState<string | null>(null);
  if (!url || fallo === url) {
    return (
      <span className={`${className} sin-foto`} role="img" aria-label={`${alt} (sin foto)`}>
        <Dibujo tipo="flor" color="#F4B6C8" />
      </span>
    );
  }
  return (
    <img className={className} src={url} alt={alt} loading="lazy" decoding="async" onError={() => setFallo(url)} />
  );
}
