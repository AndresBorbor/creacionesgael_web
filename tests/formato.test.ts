import { describe, expect, it } from "vitest";
import { enlaceWhatsApp, formatearPrecio } from "../src/formato";

describe("formatearPrecio", () => {
  it("muestra dólares con dos decimales", () => {
    expect(formatearPrecio(3.5)).toMatch(/\$\s?3,50/);
  });
});

describe("enlaceWhatsApp", () => {
  it("arma el enlace con el producto en el mensaje", () => {
    const url = enlaceWhatsApp("+593 99 123 4567", { nombre: "Flor de fomix", precio: 3.5 });
    expect(url).toMatch(/^https:\/\/wa\.me\/593991234567\?text=/);
    expect(decodeURIComponent(url!.split("text=")[1])).toContain("Flor de fomix");
  });

  it("no arma enlace si el número no es válido", () => {
    expect(enlaceWhatsApp("123", { nombre: "x", precio: 1 })).toBeNull();
  });
});
