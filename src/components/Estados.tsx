import { useEffect, useState, type ReactNode } from "react";
import { Dibujo, type TipoDibujo } from "./Dibujos";

const FRASES = ["Recortando fomix…", "Calentando la plancha…", "Pegando los pétalos…"];

export function Cargando({ tarjetas = 6 }: { tarjetas?: number }) {
  const [frase, setFrase] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setFrase((n) => (n + 1) % FRASES.length), 1100);
    return () => clearInterval(t);
  }, []);
  return (
    <>
      <div className="cargador" role="status">
        <span className="bolitas" aria-hidden="true">
          <i style={{ ["--c" as string]: "#FF7A9C" }} />
          <i style={{ ["--c" as string]: "#FFC93C" }} />
          <i style={{ ["--c" as string]: "#5CC8E8" }} />
        </span>
        <span>
          <span className="solo-lectores">Cargando productos. </span>
          <span aria-hidden="true">{FRASES[frase]}</span>
        </span>
      </div>
      <div className="rejilla" aria-hidden="true">
        {Array.from({ length: tarjetas }, (_, i) => (
          <div key={i} className="tarjeta esqueleto" style={{ ["--i" as string]: i }}>
            <div className="cuerpo">
              <div className="marco" />
              <div className="linea" />
              <div className="linea" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

interface AvisoProps {
  dibujo: TipoDibujo;
  color: string;
  titulo: string;
  texto: string;
  alerta?: boolean;
  children?: ReactNode;
}

export function AvisoGrande({ dibujo, color, titulo, texto, alerta, children }: AvisoProps) {
  return (
    <div className="aviso clay" role={alerta ? "alert" : undefined}>
      <Dibujo tipo={dibujo} color={color} />
      <h3>{titulo}</h3>
      <p>{texto}</p>
      {children}
    </div>
  );
}
