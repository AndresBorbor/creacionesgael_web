import { render, screen, waitFor, waitForElementToBeRemoved, within } from "@testing-library/react";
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
  stock: 4,
  destacado: true,
  categoria: { id: "c1", nombre: "Flores", slug: "flores" },
  imagenes: [
    { id: "i1", url: "https://ejemplo.supabase.co/flor.jpg", orden: 0, es_principal: true },
    { id: "i2", url: "https://ejemplo.supabase.co/flor-2.jpg", orden: 1, es_principal: false },
  ],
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
  localStorage.clear();
  window.history.replaceState(null, "", "/");
  fetchMock = vi.fn((url: string) => {
    const u = new URL(url);
    if (u.pathname === "/api/categorias") return respuesta(categorias);
    if (u.pathname === "/api/productos/id-1") return respuesta(flor);
    if (u.pathname.startsWith("/api/productos/")) return respuesta({ error: { mensaje: "no" } }, 404);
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

async function abrirFlor() {
  await userEvent.click(await screen.findByRole("button", { name: /Flor de fomix.*Flor decorativa/ }));
  return screen.getByRole("dialog");
}

describe("catálogo", () => {
  it("muestra los productos con precio, descripción y foto", async () => {
    render(<App esperaBusquedaMs={0} />);
    expect(await screen.findByText("Flor de fomix")).toBeInTheDocument();
    expect(screen.getByText("Flor decorativa de 20 cm")).toBeInTheDocument();
    expect(screen.getByText(/3,50/)).toBeInTheDocument();
    expect(screen.getByAltText("Flor de fomix")).toHaveAttribute("src", "https://ejemplo.supabase.co/flor.jpg");
    expect(screen.getByText("Destacado")).toBeInTheDocument();
    expect(screen.getByText("13 productos")).toBeInTheDocument();
  });

  it("muestra el estado de carga mientras llegan los productos", async () => {
    render(<App esperaBusquedaMs={0} />);
    expect(screen.getByRole("status")).toHaveTextContent("Cargando productos");
    await screen.findByText("Flor de fomix");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("carga más productos", async () => {
    render(<App esperaBusquedaMs={0} />);
    await screen.findByText("Producto 12");
    await userEvent.click(screen.getByRole("button", { name: "Ver más productos" }));
    expect(await screen.findByText("Producto 13")).toBeInTheDocument();
    expect(screen.getByText("Flor de fomix")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Ver más productos" })).not.toBeInTheDocument();
  });

  it("filtra por categoría, avisa si no hay productos y permite volver a todo", async () => {
    render(<App esperaBusquedaMs={0} />);
    await userEvent.click(await screen.findByRole("button", { name: "Fiestas" }));
    expect(await screen.findByText("No encontramos nada")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Fiestas" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(screen.getByRole("button", { name: "Ver todo el catálogo" }));
    expect(await screen.findByText("Flor de fomix")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Todo" })).toHaveAttribute("aria-pressed", "true");
  });

  it("busca por texto", async () => {
    render(<App esperaBusquedaMs={0} />);
    await screen.findByText("Producto 2");
    await userEvent.type(screen.getByRole("searchbox"), "flor");
    await waitFor(() => expect(screen.queryByText("Producto 2")).not.toBeInTheDocument());
    expect(screen.getByText("Flor de fomix")).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes("q=flor"))).toBe(true);
  });

  it("muestra un error y permite reintentar", async () => {
    fetchMock.mockImplementation((url: string) =>
      String(url).includes("/api/productos") ? respuesta({}, 500) : respuesta(categorias),
    );
    render(<App esperaBusquedaMs={0} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Intenta de nuevo");

    fetchMock.mockImplementation(() => respuesta({ datos: [flor], total: 1, pagina: 1, limite: 12 }));
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Flor de fomix")).toBeInTheDocument();
  });
});

describe("favoritos", () => {
  it("guarda un producto, lo cuenta y lo muestra en la vista de favoritos", async () => {
    render(<App esperaBusquedaMs={0} />);
    await userEvent.click(await screen.findByRole("button", { name: "Guardar en favoritos: Flor de fomix" }));
    expect(screen.getByRole("button", { name: "Quitar de favoritos: Flor de fomix" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText("Guardado en tus favoritos")).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("cg-favoritos")!)).toEqual(["id-1"]);

    await userEvent.click(screen.getByRole("button", { name: "Ver solo mis favoritos" }));
    expect(await screen.findByRole("heading", { name: "Tus favoritos" })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText("Producto 2")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: /Flor de fomix.*Flor decorativa/ })).toBeInTheDocument();
    expect(screen.getByText("1 producto")).toBeInTheDocument();
  });

  it("quita de favoritos los productos que ya no existen", async () => {
    localStorage.setItem("cg-favoritos", JSON.stringify(["id-1", "borrado"]));
    render(<App esperaBusquedaMs={0} />);
    await screen.findByText("Flor de fomix");
    await userEvent.click(screen.getByRole("button", { name: "Ver solo mis favoritos" }));
    await screen.findByText("1 producto");
    expect(JSON.parse(localStorage.getItem("cg-favoritos")!)).toEqual(["id-1"]);
  });
});

describe("ficha del producto", () => {
  it("abre la ficha con fotos, cantidad y WhatsApp, y se cierra con Escape devolviendo el foco", async () => {
    render(<App esperaBusquedaMs={0} numeroWhatsApp="593991234567" />);
    const dialogo = await abrirFlor();
    expect(within(dialogo).getByRole("heading", { name: "Flor de fomix" })).toBeInTheDocument();
    expect(within(dialogo).getByText("Disponibles: 4")).toBeInTheDocument();
    expect(window.location.pathname).toBe("/producto/id-1");
    expect(document.title).toContain("Flor de fomix");
    expect(within(dialogo).getByRole("button", { name: "Cerrar" })).toHaveFocus();

    await userEvent.click(within(dialogo).getByRole("button", { name: "Ver foto 2 de 2" }));
    expect(within(dialogo).getByAltText("Flor de fomix")).toHaveAttribute("src", "https://ejemplo.supabase.co/flor-2.jpg");

    await userEvent.click(within(dialogo).getByRole("button", { name: "Agregar uno" }));
    const whatsapp = within(dialogo).getByRole("link", { name: "Pedir por WhatsApp" });
    const texto = decodeURIComponent(whatsapp.getAttribute("href")!.split("text=")[1]);
    expect(whatsapp.getAttribute("href")).toContain("https://wa.me/593991234567");
    expect(texto).toContain("2 × Flor de fomix");
    expect(texto).toContain("/producto/id-1");

    await userEvent.keyboard("{Escape}");
    await waitForElementToBeRemoved(() => screen.queryByRole("dialog"));
    expect(screen.getByRole("button", { name: /Flor de fomix.*Flor decorativa/ })).toHaveFocus();
  });

  it("mantiene el foco dentro de la ficha", async () => {
    render(<App esperaBusquedaMs={0} numeroWhatsApp="593991234567" />);
    const dialogo = await abrirFlor();
    await userEvent.tab({ shift: true });
    expect(dialogo).toContainElement(document.activeElement as HTMLElement);
    await userEvent.tab();
    expect(within(dialogo).getByRole("button", { name: "Cerrar" })).toHaveFocus();
  });

  it("oculta el botón de WhatsApp si no hay número configurado", async () => {
    render(<App esperaBusquedaMs={0} numeroWhatsApp="" />);
    const dialogo = await abrirFlor();
    expect(within(dialogo).queryByRole("link", { name: "Pedir por WhatsApp" })).not.toBeInTheDocument();
  });

  it("abre el producto de un enlace antiguo (?producto=) y vuelve al catálogo", async () => {
    window.history.replaceState(null, "", "/?producto=id-1");
    render(<App esperaBusquedaMs={0} />);
    const dialogo = await screen.findByRole("dialog");
    expect(within(dialogo).getByRole("heading", { name: "Flor de fomix" })).toBeInTheDocument();
    await userEvent.click(within(dialogo).getByRole("button", { name: "Cerrar" }));
    await waitForElementToBeRemoved(() => screen.queryByRole("dialog"));
    expect(window.location.search).toBe("");
  });

  it("abre directamente el producto del enlace /producto/id y al cerrar vuelve a /", async () => {
    window.history.replaceState(null, "", "/producto/id-1");
    render(<App esperaBusquedaMs={0} />);
    const dialogo = await screen.findByRole("dialog");
    expect(within(dialogo).getByRole("heading", { name: "Flor de fomix" })).toBeInTheDocument();
    await userEvent.click(within(dialogo).getByRole("button", { name: "Cerrar" }));
    await waitForElementToBeRemoved(() => screen.queryByRole("dialog"));
    expect(window.location.pathname).toBe("/");
    expect(document.title).toBe("Creaciones Gael · Manualidades en fomix");
  });

  it("avisa si un producto de /producto/id ya no existe", async () => {
    window.history.replaceState(null, "", "/producto/borrado");
    render(<App esperaBusquedaMs={0} />);
    expect(await screen.findByText("Ese producto ya no está disponible")).toBeInTheDocument();
    expect(window.location.pathname).toBe("/");
  });

  it("avisa si el producto del enlace ya no existe", async () => {
    window.history.replaceState(null, "", "/?producto=borrado");
    render(<App esperaBusquedaMs={0} />);
    expect(await screen.findByText("Ese producto ya no está disponible")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(window.location.search).toBe("");
  });

  it("muestra una flor de fomix si la foto no carga", async () => {
    render(<App esperaBusquedaMs={0} />);
    const foto = await screen.findByAltText("Flor de fomix");
    foto.dispatchEvent(new Event("error"));
    expect(await screen.findByRole("img", { name: "Flor de fomix (sin foto)" })).toBeInTheDocument();
  });
});

describe("tema", () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.tema;
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
  });
  afterEach(() => vi.unstubAllGlobals());

  it("cambia a oscuro y lo recuerda", async () => {
    const usuario = userEvent.setup();
    render(<App />);
    const boton = screen.getByRole("button", { name: "Usar modo oscuro" });
    expect(document.documentElement.dataset.tema).toBeUndefined();
    await usuario.click(boton);
    expect(document.documentElement.dataset.tema).toBe("oscuro");
    expect(localStorage.getItem("cg-tema")).toBe("oscuro");
    await usuario.click(screen.getByRole("button", { name: "Usar modo claro" }));
    expect(document.documentElement.dataset.tema).toBe("claro");
  });
});
