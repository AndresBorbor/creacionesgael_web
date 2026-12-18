import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PaginaLegal } from "../src/components/PaginaLegal";
import { Pie } from "../src/components/Pie";
import { paginaLegalEnRuta, productoEnRuta } from "../src/ruta";

afterEach(() => window.history.replaceState(null, "", "/"));

describe("rutas", () => {
  it("reconoce las páginas legales, con o sin barra final", () => {
    window.history.replaceState(null, "", "/privacidad");
    expect(paginaLegalEnRuta()).toBe("privacidad");
    window.history.replaceState(null, "", "/terminos/");
    expect(paginaLegalEnRuta()).toBe("terminos");
    window.history.replaceState(null, "", "/");
    expect(paginaLegalEnRuta()).toBeNull();
  });

  it("lee el producto de /producto/<id> y de ?producto=<id>", () => {
    window.history.replaceState(null, "", "/producto/abc-123/");
    expect(productoEnRuta()).toBe("abc-123");
    window.history.replaceState(null, "", "/?producto=viejo");
    expect(productoEnRuta()).toBe("viejo");
    window.history.replaceState(null, "", "/producto/a/b");
    expect(productoEnRuta()).toBeNull();
  });
});

describe("pie de página", () => {
  it("muestra el copyright del año y enlaza a privacidad y términos", () => {
    render(<Pie />);
    expect(screen.getByText(new RegExp(`© ${new Date().getFullYear()} Creaciones Gael. Todos los derechos reservados`))).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Privacidad" })).toHaveAttribute("href", "/privacidad");
    expect(screen.getByRole("link", { name: "Términos y condiciones" })).toHaveAttribute("href", "/terminos");
  });
});

describe("páginas legales", () => {
  it("privacidad: título, derechos y fecha", () => {
    render(<PaginaLegal tipo="privacidad" />);
    expect(screen.getByRole("heading", { level: 1, name: "Política de privacidad" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tus derechos" })).toBeInTheDocument();
    expect(screen.getByText(/Última actualización/)).toBeInTheDocument();
    expect(document.title).toBe("Política de privacidad · Creaciones Gael");
    expect(screen.getByRole("link", { name: /Volver al catálogo/ })).toHaveAttribute("href", "/");
  });

  it("términos: propiedad intelectual y marcas de terceros", () => {
    render(<PaginaLegal tipo="terminos" />);
    expect(screen.getByRole("heading", { level: 1, name: "Términos y condiciones" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Propiedad intelectual" })).toBeInTheDocument();
    expect(screen.getByText(/no productos oficiales ni licenciados/)).toBeInTheDocument();
  });
});
