interface Props {
  url: string | null;
  alt: string;
  className?: string;
}

// Muestra la foto del producto o un dibujo de flor si no tiene foto
export function ImagenProducto({ url, alt, className }: Props) {
  if (!url) {
    return (
      <div className={`${className ?? ""} sin-foto`} role="img" aria-label={`${alt} (sin foto)`}>
        ✿
      </div>
    );
  }
  return <img className={className} src={url} alt={alt} loading="lazy" decoding="async" />;
}
