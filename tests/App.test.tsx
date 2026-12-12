import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../src/App";
import type { Producto } from "../src/types";

function producto(n: number, datos: Partial<Producto> = {}): Producto {
  return {
    id: `id-${n}`,
    nombre: `Producto ${n}`,
    descripcion: `Descripción ${n}`,
    precio: n,
    stock: null,
    destacado: false,
    categoria: null,
    imagenes: [],
    imagen_principal: null,
    creado_en: "2026-12-01T00:00:00.000Z",
    ...datos,
  };
}

const flor = producto(1, {
  nombre: "Flor de fomix",
  descripcion: "Flor decorativa de 20 cm",
  precio: 3.5,
  destacado: true,
  categoria: { id: "c1", nombre: "Flores", slug: "flores" },
  imagenes: [{ id: "i1", url: "https://ejemplo.supabase.co/flor.jpg", orden: 0, es_principal: true }],
  imagen_principal: "https://ejemplo.supabase.co/flor.jpg",
});

const categorias = [
  { id: "c1", nombre: "Flores", slug: "flores", descripcion: null, orden: 1 },
  { id: "c2", nombre: "Fiestas", slug: "fiestas", descripcion: null, orden: 2 },
];

function respuesta(cuerpo: unknown, status = 200) {
  return Promise.resolve(new Response(JSON.stringify(cuerpo), { status }));
}

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchMock = vi.fn((url: string) => {
    const u = new URL(url);
    if (u.pathname === "/api/categorias") return respuesta(categorias);
    const pagina = Number(u.searchParams.get("pagina"));
    if (u.searchParams.get("categoria") === "fiestas") {
      return respuesta({ datos: [], total: 0, pagina: 1, limite: 12 });
    }
    if (u.searchParams.get("q") === "flor") {
      return respuesta({ datos: [flor], total: 1, pagina: 1, limite: 12 });
    }
    const datos = pagina === 1 ? [flor, ...Array.from({ length: 11 }, (_, i) => producto(i + 2))] : [producto(13)];
    return respuesta({ datos, total: 13, pagina, limite: 12 });
  });
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("catálogo", () => {
  it("muestra los productos con precio, descripción y foto", async () => {
    render(<App esperaBusquedaMs={0} />);
    expect(await screen.findByText("Flor de fomix")).toBeInTheDocument();
    expect(screen.getByText("Flor decorativa de 20 cm")).toBeInTheDocument();
    expect(screen.getByText(/3,50/)).toBeInTheDocument();
    expect(screen.getByAltText("Flor de fomix")).toHaveAttribute("src", "https://ejemplo.supabase.co/flor.jpg");
    expect(screen.getByText("Destacado")).toBeInTheDocument();
  });

  it("carga más productos", async () => {
    render(<App esperaBusquedaMs={0} />);
    await screen.findByText("Producto 12");
    await userEvent.click(screen.getByRole("button", { name: "Ver más productos" }));
    expect(await screen.findByText("Producto 13")).toBeInTheDocument();
    expect(screen.getByText("Flor de fomix")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ver más productos" })).not.toBeInTheDocument();
  });

  it("filtra por categoría y avisa si no hay productos", async () => {
    render(<App esperaBusquedaMs={0} />);
    await userEvent.click(await screen.findByRole("button", { name: "Fiestas" }));
    expect(await screen.findByText("No encontramos productos con esos filtros.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fiestas" })).toHaveAttribute("aria-pressed", "true");
  });

  it("busca por texto", async () => {
    render(<App esperaBusquedaMs={0} />);
    await screen.findByText("Producto 2");
    await userEvent.type(screen.getByRole("searchbox"), "flor");
    await waitFor(() => expect(screen.queryByText("Producto 2")).not.toBeInTheDocument());
    expect(screen.getByText("Flor de fomix")).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes("q=flor"))).toBe(true);
  });

  it("abre el detalle con el botón de WhatsApp y se cierra con Escape", async () => {
    render(<App esperaBusquedaMs={0} numeroWhatsApp="593991234567" />);
    await userEvent.click(await screen.findByRole("button", { name: /Flor de fomix/ }));
    const dialogo = screen.getByRole("dialog");
    expect(within(dialogo).getByRole("heading", { name: "Flor de fomix" })).toBeInTheDocument();
    expect(within(dialogo).getByRole("link", { name: "Pedir por WhatsApp" })).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/593991234567"),
    );
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("oculta el botón de WhatsApp si no hay número configurado", async () => {
    render(<App esperaBusquedaMs={0} numeroWhatsApp="" />);
    await userEvent.click(await screen.findByRole("button", { name: /Flor de fomix/ }));
    expect(screen.queryByRole("link", { name: "Pedir por WhatsApp" })).not.toBeInTheDocument();
  });

  it("muestra un error y permite reintentar", async () => {
    fetchMock.mockImplementationOnce(() => Promise.reject(new TypeError("sin red")));
    fetchMock.mockImplementation((url: string) =>
      String(url).includes("/api/productos") ? respuesta({}, 500) : respuesta(categorias),
    );
    render(<App esperaBusquedaMs={0} />);
    expect(await screen.findByRole("alert")).toHaveTextContent(/Intenta de nuevo|conexión/);

    fetchMock.mockImplementation(() => respuesta({ datos: [flor], total: 1, pagina: 1, limite: 12 }));
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Flor de fomix")).toBeInTheDocument();
  });
});
