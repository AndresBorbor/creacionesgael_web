import { useCallback, useEffect, useState } from "react";
import { obtenerCategorias, obtenerProductos } from "./api";
import { DetalleProducto } from "./components/DetalleProducto";
import { Encabezado } from "./components/Encabezado";
import { Filtros } from "./components/Filtros";
import { TarjetaProducto } from "./components/TarjetaProducto";
import type { Categoria, Producto } from "./types";

const POR_PAGINA = 12;

interface Props {
  numeroWhatsApp?: string;
  esperaBusquedaMs?: number;
}

export function App({
  numeroWhatsApp = import.meta.env.VITE_WHATSAPP_NUMERO,
  esperaBusquedaMs = 350,
}: Props) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoria, setCategoria] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [busquedaAplicada, setBusquedaAplicada] = useState("");
  const [productos, setProductos] = useState<Producto[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const [seleccionado, setSeleccionado] = useState<Producto | null>(null);

  // Categorías: una vez al inicio. Si fallan, el catálogo funciona igual.
  useEffect(() => {
    const control = new AbortController();
    obtenerCategorias(control.signal).then(setCategorias, () => undefined);
    return () => control.abort();
  }, []);

  // Espera a que la persona deje de escribir antes de buscar
  useEffect(() => {
    const t = setTimeout(() => {
      setBusquedaAplicada(busqueda);
      setPagina(1);
    }, esperaBusquedaMs);
    return () => clearTimeout(t);
  }, [busqueda, esperaBusquedaMs]);

  useEffect(() => {
    const control = new AbortController();
    setCargando(true);
    setError(null);
    obtenerProductos({ categoria, q: busquedaAplicada, pagina, limite: POR_PAGINA }, control.signal)
      .then((res) => {
        setProductos((previos) => (pagina === 1 ? res.datos : [...previos, ...res.datos]));
        setTotal(res.total);
        setCargando(false);
      })
      .catch((e: Error) => {
        if (e.name === "AbortError") return;
        setError(e.message);
        setCargando(false);
      });
    return () => control.abort();
  }, [categoria, busquedaAplicada, pagina, intento]);

  const cerrar = useCallback(() => setSeleccionado(null), []);
  const hayMas = productos.length < total;

  return (
    <>
      <Encabezado />
      <main className="contenedor">
        <Filtros
          categorias={categorias}
          categoria={categoria}
          busqueda={busqueda}
          onCategoria={(slug) => {
            setCategoria(slug);
            setPagina(1);
          }}
          onBusqueda={setBusqueda}
        />

        {error && (
          <div className="aviso aviso--error" role="alert">
            <p>{error}</p>
            <button type="button" className="boton" onClick={() => setIntento((n) => n + 1)}>
              Reintentar
            </button>
          </div>
        )}

        {!error && !cargando && productos.length === 0 && (
          <p className="aviso">No encontramos productos con esos filtros.</p>
        )}

        <div className="rejilla" aria-busy={cargando}>
          {productos.map((p) => (
            <TarjetaProducto key={p.id} producto={p} onVer={setSeleccionado} />
          ))}
        </div>

        {cargando && <p className="aviso" role="status">Cargando productos…</p>}

        {!cargando && !error && hayMas && (
          <div className="centrado">
            <button type="button" className="boton" onClick={() => setPagina((n) => n + 1)}>
              Ver más productos
            </button>
          </div>
        )}
      </main>
      <footer className="pie">
        <p>© {new Date().getFullYear()} Creaciones Gael · Manualidades en fomix</p>
      </footer>
      {seleccionado && (
        <DetalleProducto producto={seleccionado} numeroWhatsApp={numeroWhatsApp} onCerrar={cerrar} />
      )}
    </>
  );
}
