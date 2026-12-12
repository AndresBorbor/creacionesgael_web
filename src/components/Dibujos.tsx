import { useId } from "react";

// Dibujos de fomix con aspecto de arcilla (degradado radial + brillo).
// Se usan en la portada y cuando un producto todavía no tiene foto.

export type TipoDibujo = "flor" | "nube" | "estrella" | "corazon" | "caja";

function mezcla(a: string, b: string, t: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a);
  const y = p(b);
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

function puntosEstrella(cx: number, cy: number, R: number, r: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const d = i % 2 ? r : R;
    return `${(cx + d * Math.cos(a)).toFixed(1)},${(cy + d * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
}

const VERDE = "#9CC3A9";
const SOL = "#F3D2B3";

interface Props {
  tipo: TipoDibujo;
  color: string;
  className?: string;
}

export function Dibujo({ tipo, color, className }: Props) {
  const base = useId().replace(/:/g, "");
  const colores = [color, SOL, VERDE, "#E3A1B4", "#C2506F"];
  const g = (c: string) => `url(#${base}-${colores.indexOf(c)})`;
  const brillo = (x: number, y: number, rx: number, ry: number, r = 0) => (
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" opacity={0.55} transform={`rotate(${r} ${x} ${y})`} />
  );

  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <defs>
        {colores.map((c, i) => (
          <radialGradient key={i} id={`${base}-${i}`} cx="35%" cy="28%" r="80%">
            <stop offset="0" stopColor={mezcla(c, "#ffffff", 0.5)} />
            <stop offset="0.5" stopColor={c} />
            <stop offset="1" stopColor={mezcla(c, "#000000", 0.25)} />
          </radialGradient>
        ))}
      </defs>
      <ellipse cx="100" cy="188" rx="62" ry="8" fill="rgba(120,60,80,.14)" />
      {tipo === "flor" && (
        <>
          <path d="M100 120 C98 150 104 165 100 186" stroke="#8DB89C" strokeWidth="11" strokeLinecap="round" fill="none" />
          <ellipse cx="128" cy="160" rx="26" ry="11" fill={g(VERDE)} transform="rotate(-30 128 160)" />
          <ellipse cx="74" cy="150" rx="22" ry="10" fill={g(VERDE)} transform="rotate(30 74 150)" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="100" cy="58" rx="26" ry="36" fill={g(color)} transform={`rotate(${a} 100 92)`} />
          ))}
          <circle cx="100" cy="92" r="24" fill={g(SOL)} />
          {brillo(92, 84, 8, 5, -30)}
        </>
      )}
      {tipo === "nube" && (
        <>
          {[
            [70, 110, 34],
            [104, 92, 42],
            [140, 112, 32],
            [100, 126, 36],
          ].map(([x, y, r]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={g(color)} />
          ))}
          <circle cx="88" cy="112" r="5" fill="#3D2A31" />
          <circle cx="118" cy="112" r="5" fill="#3D2A31" />
          <path d="M96 124q7 6 14 0" stroke="#3D2A31" strokeWidth="4" fill="none" strokeLinecap="round" />
          {brillo(90, 70, 14, 7, -20)}
        </>
      )}
      {tipo === "estrella" && (
        <>
          <polygon
            points={puntosEstrella(100, 104, 84, 38)}
            fill={g(color)}
            stroke={g(color)}
            strokeWidth="14"
            strokeLinejoin="round"
          />
          {brillo(80, 80, 10, 6, -30)}
        </>
      )}
      {tipo === "corazon" && (
        <>
          <path d="M100 172S30 128 30 78a34 34 0 0 1 70-14 34 34 0 0 1 70 14c0 50-70 94-70 94Z" fill={g(color)} />
          {brillo(62, 66, 14, 8, -35)}
        </>
      )}
      {tipo === "caja" && (
        <>
          <rect x="40" y="86" width="120" height="96" rx="16" fill={g(color)} />
          <rect x="30" y="68" width="140" height="34" rx="14" fill={g(color)} />
          <rect x="90" y="68" width="20" height="114" rx="6" fill={g("#E3A1B4")} />
          <ellipse cx="78" cy="52" rx="26" ry="16" fill={g("#E3A1B4")} transform="rotate(-25 78 52)" />
          <ellipse cx="122" cy="52" rx="26" ry="16" fill={g("#E3A1B4")} transform="rotate(25 122 52)" />
          <circle cx="100" cy="64" r="13" fill={g("#C2506F")} />
          {brillo(58, 82, 14, 5)}
        </>
      )}
    </svg>
  );
}
