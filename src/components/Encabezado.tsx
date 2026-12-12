import { useEffect, useState } from "react";
import { useTema } from "../hooks/useTema";
import { IconoCorazon, IconoFlor, IconoLuna, IconoLupa, IconoSol } from "./Iconos";

interface Props {
  busqueda: string;
  onBusqueda: (texto: string) => void;
  soloFavoritos: boolean;
  onSoloFavoritos: () => void;
  totalFavoritos: number;
}

export function Encabezado({ busqueda, onBusqueda, soloFavoritos, onSoloFavoritos, totalFavoritos }: Props) {
  const [compacto, setCompacto] = useState(false);
  const [salto, setSalto] = useState(0);
  const { oscuro, alternar } = useTema();

  useEffect(() => {
    const alDesplazar = () => setCompacto(window.scrollY > 24);
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => window.removeEventListener("scroll", alDesplazar);
  }, []);

  // El número rebota cada vez que cambia
  useEffect(() => setSalto((n) => n + 1), [totalFavoritos]);

  return (
    <header className={`cabecera${compacto ? " cabecera--compacta" : ""}`}>
      <div className="envoltura">
        <div className="barra clay">
          <a className="marca" href="#inicio" aria-label="Creaciones Gael, inicio">
            <IconoFlor />
            <span>
              <b>Creaciones Gael</b>
              <small>Manualidades en fomix</small>
            </span>
          </a>
          <label className="buscador">
            <span className="solo-lectores">Buscar productos</span>
            <input
              type="search"
              placeholder="Busca flores, fiestas, regalos…"
              autoComplete="off"
              maxLength={80}
              value={busqueda}
              onChange={(e) => onBusqueda(e.target.value)}
            />
            <IconoLupa />
          </label>
          <button
            type="button"
            className="btn btn--icono tema-boton"
            aria-pressed={oscuro}
            aria-label={oscuro ? "Usar modo claro" : "Usar modo oscuro"}
            onClick={alternar}
          >
            <IconoSol />
            <IconoLuna />
          </button>
          <button
            type="button"
            className="btn btn--icono fav-cabecera"
            aria-pressed={soloFavoritos}
            aria-label={soloFavoritos ? "Ver todos los productos" : "Ver solo mis favoritos"}
            onClick={onSoloFavoritos}
          >
            <IconoCorazon />
            <span key={salto} className="num salto" aria-hidden="true">
              {totalFavoritos}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
