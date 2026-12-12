import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { avisoStock, TarjetaProducto } from "../src/components/TarjetaProducto";
import type { Producto } from "../src/types";

const base: Producto = {
  id: "p1",
  nombre: "Girasol grande",
  descripcion: "Girasol de 35 cm",
  precio: 5.25,
  stock: null,
  destacado: false,
  categoria: null,
  imagenes: [],
  imagen_principal: null,
  creado_en: "2026-12-12T00:00:00Z",
};

const pintar = (stock: number | null) =>
  render(
    <TarjetaProducto producto={{ ...base, stock }} indice={0} favorito={false} onVer={vi.fn()} onFavorito={vi.fn()} />,
  );

describe("avisoStock", () => {
  it("avisa solo cuando quedan pocas unidades o está agotado", () => {
    expect(avisoStock(null)).toBeNull();
    expect(avisoStock(10)).toBeNull();
    expect(avisoStock(3)).toBe("¡Quedan 3!");
    expect(avisoStock(1)).toBe("¡Queda 1!");
    expect(avisoStock(0)).toBe("Agotado · bajo pedido");
  });
});

describe("TarjetaProducto", () => {
  it("muestra el aviso de agotado dentro del botón de la tarjeta", () => {
    pintar(0);
    expect(screen.getByRole("button", { name: /Girasol grande.*Agotado · bajo pedido/ })).toBeInTheDocument();
  });

  it("no muestra aviso si no se controla el stock", () => {
    pintar(null);
    expect(screen.queryByText(/Agotado|Queda/)).not.toBeInTheDocument();
  });
});
