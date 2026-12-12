import { useRef, type PointerEvent } from "react";
import { useMovimientoReducido } from "../hooks/useMovimientoReducido";
import { Dibujo, type TipoDibujo } from "./Dibujos";
import { IconoChat, IconoGota, IconoRegalo } from "./Iconos";

const PIEZAS: { tipo: TipoDibujo; color: string; x: string; y: string; t: string; d: string; dl: string }[] = [
  { tipo: "flor", color: "#F4B6C8", x: "8%", y: "14%", t: "38%", d: "6s", dl: "0s" },
  { tipo: "nube", color: "#FFFFFF", x: "52%", y: "4%", t: "30%", d: "7.5s", dl: "-2s" },
  { tipo: "estrella", color: "#F3D2B3", x: "62%", y: "40%", t: "30%", d: "5.5s", dl: "-1s" },
  { tipo: "corazon", color: "#C2506F", x: "38%", y: "58%", t: "24%", d: "6.5s", dl: "-3s" },
  { tipo: "caja", color: "#EBD9CC", x: "6%", y: "60%", t: "22%", d: "8s", dl: "-4s" },
];

export function Portada() {
  const escena = useRef<HTMLDivElement>(null);
  const reducido = useMovimientoReducido();

  // Las piezas se mueven un poco al pasar el ratón (profundidad)
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    if (reducido || e.pointerType !== "mouse" || !escena.current) return;
    const r = escena.current.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5;
    const dy = (e.clientY - r.top) / r.height - 0.5;
    escena.current.querySelectorAll<HTMLElement>("[data-p]").forEach((el) => {
      const k = Number(el.dataset.p) * 6;
      el.style.transform = `translate(${(-dx * k).toFixed(1)}px, ${(-dy * k).toFixed(1)}px)`;
    });
  };
  const soltar = () => escena.current?.querySelectorAll<HTMLElement>("[data-p]").forEach((el) => (el.style.transform = ""));

  // Al tocar una pieza, rebota como gelatina
  const tocar = (e: PointerEvent<HTMLDivElement>) => {
    const pieza = (e.target as HTMLElement).closest(".pieza");
    if (!pieza || reducido) return;
    pieza.classList.remove("gelatina");
    void (pieza as HTMLElement).offsetWidth;
    pieza.classList.add("gelatina");
  };

  return (
    <>
      <section className="envoltura portada" aria-labelledby="titulo-portada">
        <div>
          <h1 id="titulo-portada">Manualidades en fomix, hechas a mano</h1>
          <p>
            Flores, decoración para fiestas, regalos y cosas para la escuela. Elige lo que te guste, escríbenos por
            WhatsApp y lo preparamos para ti.
          </p>
          <div className="acciones">
            <a className="btn btn--rosa" href="#catalogo">
              Ver el catálogo
            </a>
            <a className="btn" href="#como-pedir">
              Cómo pedir
            </a>
          </div>
        </div>
        <div
          className="escena"
          ref={escena}
          aria-hidden="true"
          onPointerMove={mover}
          onPointerLeave={soltar}
          onPointerDown={tocar}
          onAnimationEnd={(e) => (e.target as HTMLElement).classList.remove("gelatina")}
        >
          {PIEZAS.map((p, i) => (
            <div
              key={p.tipo}
              className="pieza"
              style={{ left: p.x, top: p.y, ["--t" as string]: p.t, ["--d" as string]: p.d, ["--dl" as string]: p.dl }}
            >
              <div data-p={i + 1}>
                <Dibujo tipo={p.tipo} color={p.color} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="envoltura pasos" id="como-pedir" aria-label="Cómo pedir">
        <div className="paso clay">
          <span className="icono">
            <IconoGota />
          </span>
          <span>
            <b>Elige tu producto</b>
            <span>Mira fotos y precios en el catálogo.</span>
          </span>
        </div>
        <div className="paso clay">
          <span className="icono">
            <IconoChat />
          </span>
          <span>
            <b>Escríbenos por WhatsApp</b>
            <span>El mensaje ya va con tu pedido escrito.</span>
          </span>
        </div>
        <div className="paso clay">
          <span className="icono">
            <IconoRegalo />
          </span>
          <span>
            <b>Coordinamos la entrega</b>
            <span>Acordamos contigo el día y el lugar.</span>
          </span>
        </div>
      </section>
    </>
  );
}
