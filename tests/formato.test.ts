import { describe, expect, it } from "vitest";
import { enlaceWhatsApp, formatearPrecio, quitarTildes } from "../src/formato";

describe("formatearPrecio", () => {
  it("muestra dólares con dos decimales", () => {
    expect(formatearPrecio(3.5)).toMatch(/\$\s?3,50/);
  });
});

describe("quitarTildes", () => {
  it("compara sin tildes ni mayúsculas", () => {
    expect(quitarTildes("Decoración ÁRBOL")).toBe("decoracion arbol");
  });
});

describe("enlaceWhatsApp", () => {
  it("arma el enlace con el producto en el mensaje", () => {
    const url = enlaceWhatsApp("+593 99 123 4567", { nombre: "Flor de fomix", precio: 3.5 });
    expect(url).toMatch(/^https:\/\/wa\.me\/593991234567\?text=/);
    expect(decodeURIComponent(url!.split("text=")[1])).toContain("1 × Flor de fomix");
  });

  it("incluye la cantidad, el total y el enlace al producto", () => {
    const url = enlaceWhatsApp("593991234567", {
      nombre: "Flor",
      precio: 3.5,
      cantidad: 3,
      enlace: "https://tienda.ec/?producto=abc",
    });
    const texto = decodeURIComponent(url!.split("text=")[1]);
    expect(texto).toContain("3 × Flor");
    expect(texto).toMatch(/10,50/);
    expect(texto).toContain("https://tienda.ec/?producto=abc");
  });

  it("no arma enlace si el número no es válido", () => {
    expect(enlaceWhatsApp("123", { nombre: "x", precio: 1 })).toBeNull();
  });
});
