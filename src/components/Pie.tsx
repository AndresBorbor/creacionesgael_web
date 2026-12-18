import { SITIO } from "../sitio";

export function Pie() {
  const anio = new Date().getFullYear();
  return (
    <footer className="pie">
      <div className="envoltura">
        <div className="pie-marca">
          <b>{SITIO.nombre}</b>
          <span>Manualidades en fomix hechas a mano</span>
        </div>
        <nav className="pie-enlaces" aria-label="Información legal">
          <a href="/privacidad">Privacidad</a>
          <a href="/terminos">Términos y condiciones</a>
        </nav>
        <p className="pie-legal">
          © {anio} {SITIO.titular}. Todos los derechos reservados. Las fotos, diseños y textos de este sitio son
          originales: no se permite copiarlos ni usarlos sin autorización.
        </p>
      </div>
    </footer>
  );
}
