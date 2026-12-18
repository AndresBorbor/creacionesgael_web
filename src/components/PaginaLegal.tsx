import type { ReactNode } from "react";
import { useMetadatos } from "../hooks/useMetadatos";
import type { PaginaLegal as Tipo } from "../ruta";
import { SITIO } from "../sitio";
import { Pie } from "./Pie";

// Textos legales básicos para una tienda pequeña en Ecuador.
// Son una base razonable, no asesoría legal: conviene que los revise un abogado.

function Contacto() {
  const partes: ReactNode[] = [];
  if (SITIO.correo) partes.push(<a key="c" href={`mailto:${SITIO.correo}`}>{SITIO.correo}</a>);
  if (SITIO.whatsapp) {
    partes.push(
      <a key="w" href={`https://wa.me/${SITIO.whatsapp}`} rel="noopener noreferrer" target="_blank">
        WhatsApp
      </a>,
    );
  }
  if (!partes.length) return <>el WhatsApp de la tienda</>;
  return <>{partes.reduce<ReactNode[]>((acc, p, i) => (i ? [...acc, " o ", p] : [p]), [])}</>;
}

function Privacidad() {
  return (
    <>
      <h1>Política de privacidad</h1>
      <p className="legal-fecha">Última actualización: {SITIO.legalActualizado}</p>
      <p>
        En {SITIO.nombre} cuidamos tus datos personales conforme a la Ley Orgánica de Protección de Datos Personales del
        Ecuador. Aquí explicamos qué datos usamos y para qué.
      </p>

      <h2>Qué datos usamos</h2>
      <ul>
        <li>
          <b>Navegar el catálogo no requiere registro.</b> No usamos cookies de publicidad ni herramientas de
          seguimiento.
        </li>
        <li>
          <b>En tu navegador</b> guardamos tus favoritos y si prefieres el modo claro u oscuro. Esa información se queda
          en tu equipo; puedes borrarla limpiando los datos del sitio.
        </li>
        <li>
          <b>Datos técnicos:</b> nuestros servidores registran por poco tiempo la dirección IP y el tipo de navegador,
          solo para proteger el sitio contra abusos.
        </li>
        <li>
          <b>Pedidos por WhatsApp:</b> si nos escribes, usamos tu número, tu nombre y lo que nos cuentes solo para
          atender tu pedido y coordinar la entrega. No los vendemos ni los compartimos con fines comerciales.
        </li>
      </ul>

      <h2>Con quién se comparten</h2>
      <p>
        Usamos proveedores que procesan datos en nuestro nombre: el alojamiento del sitio, Supabase (base de datos y
        fotos de productos) y WhatsApp, de Meta, para los mensajes. Cada uno tiene su propia política de privacidad.
        Algunos de estos servicios pueden guardar datos fuera del Ecuador.
      </p>

      <h2>Cuánto tiempo los guardamos</h2>
      <p>
        Los datos de un pedido se guardan mientras sean necesarios para atenderlo y para cumplir obligaciones legales,
        como las tributarias. Después se eliminan.
      </p>

      <h2>Tus derechos</h2>
      <p>
        Puedes pedirnos acceder a tus datos, corregirlos, eliminarlos, oponerte a su uso o recibir una copia. Escríbenos
        por <Contacto /> y te responderemos en un plazo máximo de 15 días.
      </p>

      <h2>Cambios</h2>
      <p>Si cambiamos esta política, publicaremos la versión nueva en esta página con su fecha.</p>
    </>
  );
}

function Terminos() {
  return (
    <>
      <h1>Términos y condiciones</h1>
      <p className="legal-fecha">Última actualización: {SITIO.legalActualizado}</p>

      <h2>Sobre el catálogo</h2>
      <ul>
        <li>Los precios están en dólares de los Estados Unidos (USD) y pueden cambiar sin previo aviso.</li>
        <li>
          Cada pieza está hecha a mano: el color, el tamaño y los detalles pueden variar un poco respecto a las fotos.
        </li>
        <li>La disponibilidad no está garantizada hasta que confirmemos tu pedido.</li>
      </ul>

      <h2>Pedidos y pagos</h2>
      <p>
        Este sitio es un catálogo y no cobra pagos. Los pedidos se acuerdan por WhatsApp, donde confirmamos el precio
        final, la forma de pago, la fecha y el costo de entrega. El pedido queda firme cuando ambas partes lo confirman
        por ese medio.
      </p>

      <h2>Propiedad intelectual</h2>
      <p>
        Las fotos, los diseños de las piezas, los textos, el logotipo y la apariencia de este sitio pertenecen a{" "}
        {SITIO.titular} y están protegidos por las leyes de propiedad intelectual. No se permite copiarlos, reproducirlos,
        venderlos ni usarlos con fines comerciales sin autorización escrita.
      </p>
      <p>
        Los personajes, marcas y nombres de terceros que puedan aparecer en algunos productos pertenecen a sus
        respectivos dueños. Son piezas artesanales hechas por encargo, no productos oficiales ni licenciados.
      </p>

      <h2>Responsabilidad</h2>
      <p>
        Hacemos lo posible para que la información del sitio sea correcta, pero puede contener errores. Si encuentras
        uno, avísanos y lo corregiremos.
      </p>

      <h2>Ley aplicable y contacto</h2>
      <p>
        Estos términos se rigen por las leyes de la República del Ecuador, incluida la Ley Orgánica de Defensa del
        Consumidor. Para cualquier consulta escríbenos por <Contacto />.
      </p>
    </>
  );
}

export function PaginaLegal({ tipo }: { tipo: Tipo }) {
  useMetadatos(null, `${tipo === "privacidad" ? "Política de privacidad" : "Términos y condiciones"} · ${SITIO.nombre}`);
  return (
    <>
      <header className="legal-cabecera envoltura">
        <a className="btn" href="/">
          ← Volver al catálogo
        </a>
      </header>
      <main className="envoltura">
        <article className="legal clay">{tipo === "privacidad" ? <Privacidad /> : <Terminos />}</article>
      </main>
      <Pie />
    </>
  );
}
