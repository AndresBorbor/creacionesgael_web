// Datos del sitio que usan la web y las páginas legales.
// scripts/prerender.mjs repite los mismos textos para las páginas estáticas: si cambias
// algo aquí, cámbialo también allá.

export const SITIO = {
  nombre: "Creaciones Gael",
  titulo: "Creaciones Gael · Manualidades en fomix",
  descripcion:
    "Creaciones Gael: manualidades en fomix hechas a mano. Flores, decoración de fiestas, cajas y más.",
  /** Titular de los derechos de autor de fotos, diseños y textos. */
  titular: "Creaciones Gael",
  /** Dominio público, sin barra final (VITE_SITE_URL). Vacío en local. */
  url: (import.meta.env.VITE_SITE_URL ?? "").replace(/\/+$/, ""),
  /** Contacto para privacidad y términos. Si no hay correo, se remite a WhatsApp. */
  correo: import.meta.env.VITE_CORREO_CONTACTO ?? "",
  whatsapp: import.meta.env.VITE_WHATSAPP_NUMERO ?? "",
  /** Fecha de la última revisión de Privacidad y Términos. */
  legalActualizado: "18 de diciembre de 2026",
};

/** Recorta un texto a `max` caracteres sin cortar palabras. */
export function resumir(texto: string, max = 155): string {
  const limpio = texto.replace(/\s+/g, " ").trim();
  if (limpio.length <= max) return limpio;
  const corte = limpio.slice(0, max - 1);
  const espacio = corte.lastIndexOf(" ");
  return `${(espacio > max * 0.6 ? corte.slice(0, espacio) : corte).replace(/[\s.,;:]+$/, "")}…`;
}
