import { act, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Avisos } from "../src/components/Avisos";
import { useAvisos } from "../src/hooks/useAvisos";

describe("Avisos", () => {
  it("se anuncian en una región aria-live (lectores de pantalla)", () => {
    const { container } = render(<Avisos avisos={[{ id: 1, texto: "Guardado en tus favoritos", detalle: "Flor" }]} />);
    const region = container.querySelector(".tostadas");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toHaveTextContent("Guardado en tus favoritos");
    expect(screen.getByText("Flor")).toBeInTheDocument();
  });
});

describe("useAvisos", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("los avisos con detalle duran más que los cortos", () => {
    const { result } = renderHook(() => useAvisos());
    act(() => {
      result.current.avisar("Corto");
      result.current.avisar("Con detalle", "segunda línea");
    });
    act(() => vi.advanceTimersByTime(3600));
    expect(result.current.avisos.map((a) => a.texto)).toEqual(["Con detalle"]);
    act(() => vi.advanceTimersByTime(1800));
    expect(result.current.avisos).toEqual([]);
  });
});
