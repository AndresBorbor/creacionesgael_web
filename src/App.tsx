import { useCallback, useEffect, useRef, useState } from "react";
import { ErrorApi, obtenerCategorias, obtenerProducto, obtenerProductos } from "./api";
import { Avisos } from "./components/Avisos";
import { Categorias } from "./components/Categorias";
import { DetalleProducto } from "./components/DetalleProducto";
import { Encabezado } from "./components/Encabezado";
import { AvisoGrande, Cargando } from "./components/Estados";
import { Portada } from "./components/Portada";
import { TarjetaProducto } from "./components/TarjetaProducto";
import { quitarTildes } from "./formato";
import { useAvisos } from "./hooks/useAvisos";
import { useFavoritos } from "./hooks/useFavoritos";
import { abrirEnRuta, productoEnRuta, quitarDeRuta } from "./ruta";
import type { Categoria, Producto } from "./types";

const POR_PAGINA = 12;

interface Props {
  numeroWhatsApp?: string;
  esperaBusquedaMs?: number;
}

export function App({
  numeroWhatsApp = import.meta.env.VITE_WHATSAPP_NUMERO,
  esperaBusquedaMs = 300,
}: Props) {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoria, setCategoria] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [busquedaAplicada, setBusquedaAplicada] = useState("");
  const [soloFavoritos, setSoloFavoritos] = useState(false);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [total, setTotal] = useState(0);
  const [pagina, setPagina] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const [abierto, setAbierto] = useState<Producto | null>(null);
  const empujado = useRef(false);
  const abiertoId = useRef<string | null>(null);
  abiertoId.current = abierto?.id ?? null;

  const favoritos = useFavoritos();
  const { avisos, avisar } = useAvisos();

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

  // Catálogo normal, por páginas
  useEffect(() => {
    if (soloFavoritos) return;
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
  }, [categoria, busquedaAplicada, pagina, intento, soloFavoritos]);

  // Solo favoritos: se piden uno por uno. Los que ya no existen se quitan de la lista.
  const idsFavoritos = favoritos.ids.join(",");
  const { quitarVarios, alternar: alternarId } = favoritos;
  useEffect(() => {
    if (!soloFavoritos) return;
    const ids = idsFavoritos ? idsFavoritos.split(",") : [];
    const control = new AbortController();
    setCargando(true);
    setError(null);
    Promise.allSettled(ids.map((id) => obtenerProducto(id, control.signal))).then((resultados) => {
      if (control.signal.aborted) return;
      const encontrados: Producto[] = [];
      const borrados: string[] = [];
      let fallo: string | null = null;
      resultados.forEach((r, i) => {
        if (r.status === "fulfilled") encontrados.push(r.value);
        else if (r.reason instanceof ErrorApi && r.reason.estado === 404) borrados.push(ids[i]);
        else fallo = (r.reason as Error).message;
      });
      if (borrados.length) quitarVarios(borrados);
      if (fallo && !encontrados.length) setError(fallo);
      setProductos(encontrados);
      setTotal(encontrados.length);
      setCargando(false);
    });
    return () => control.abort();
    // Solo al entrar en favoritos o reintentar; quitar uno no vuelve a pedir todo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [soloFavoritos, intento]);

  // Producto en la dirección (?producto=id): al llegar y con el botón atrás
  useEffect(() => {
    const control = new AbortController();
    const sincronizar = () => {
      const id = productoEnRuta();
      if (!id) {
        empujado.current = false;
        setAbierto(null);
        return;
      }
      if (abiertoId.current === id) return;
      obtenerProducto(id, control.signal).then(setAbierto, (e: Error) => {
        if (e.name === "AbortError") return;
        quitarDeRuta();
        avisar("Ese producto ya no está disponible");
      });
    };
    sincronizar();
    window.addEventListener("popstate", sincronizar);
    return () => {
      control.abort();
      window.removeEventListener("popstate", sincronizar);
    };
  }, [avisar]);

  const ver = useCallback((p: Producto) => {
    abrirEnRuta(p.id);
    empujado.current = true;
    setAbierto(p);
  }, []);

  const cerrar = useCallback(() => {
    if (empujado.current) {
      empujado.current = false;
      window.history.back();
    } else {
      quitarDeRuta();
    }
    setAbierto(null);
  }, []);

  const alternarFavorito = useCallback(
    (p: Producto) => {
      const agregado = alternarId(p.id);
      avisar(agregado ? "Guardado en tus favoritos" : "Quitado de tus favoritos", p.nombre);
    },
    [alternarId, avisar],
  );

  const limpiar = () => {
    setCategoria("");
    setBusqueda("");
    setBusquedaAplicada("");
    setSoloFavoritos(false);
    setPagina(1);
  };

  // En favoritos, la categoría y el texto se aplican aquí mismo
  const texto = quitarTildes(busquedaAplicada.trim());
  const visibles = soloFavoritos
    ? productos.filter(
        (p) =>
          favoritos.esFavorito(p.id) &&
          (!categoria || p.categoria?.slug === categoria) &&
          (!texto || quitarTildes(`${p.nombre} ${p.descripcion}`).includes(texto)),
      )
    : productos;
  const cantidadTotal = soloFavoritos ? visibles.length : total;
  const hayMas = !soloFavoritos && productos.length < total;
  const primeraCarga = cargando && (pagina === 1 || soloFavoritos);

  return (
    <>
      <a className="saltar" href="#catalogo">
        Ir al catálogo
      </a>
      <Encabezado
        busqueda={busqueda}
        onBusqueda={setBusqueda}
        soloFavoritos={soloFavoritos}
        onSoloFavoritos={() => {
          setSoloFavoritos((v) => !v);
          setPagina(1);
          document.getElementById("catalogo")?.scrollIntoView?.();
        }}
        totalFavoritos={favoritos.ids.length}
      />
      <main id="inicio">
        <Portada />
        <section className="envoltura" id="catalogo" aria-labelledby="titulo-catalogo">
          <div className="cabeza-cat">
            <h2 id="titulo-catalogo">{soloFavoritos ? "Tus favoritos" : "Catálogo"}</h2>
            <span className="conteo" aria-live="polite">
              {!primeraCarga && !error && (cantidadTotal === 1 ? "1 producto" : `${cantidadTotal} productos`)}
            </span>
          </div>
          <Categorias
            categorias={categorias}
            activa={categoria}
            onCambiar={(slug) => {
              setCategoria(slug);
              setPagina(1);
            }}
          />

          {error && (
            <AvisoGrande dibujo="nube" color="#D9CFCC" titulo="No pudimos cargar el catálogo" texto={error} alerta>
              <button type="button" className="btn btn--rosa" onClick={() => setIntento((n) => n + 1)}>
                Reintentar
              </button>
            </AvisoGrande>
          )}

          {!error && primeraCarga && <Cargando />}

          {!error && !primeraCarga && visibles.length === 0 && (
            <AvisoGrande
              dibujo="caja"
              color="#E9D8C8"
              titulo={soloFavoritos && favoritos.ids.length === 0 ? "Aún no tienes favoritos" : "No encontramos nada"}
              texto={
                soloFavoritos && favoritos.ids.length === 0
                  ? "Toca el corazón de un producto para guardarlo aquí."
                  : categoria || busquedaAplicada
                    ? "Prueba con otra palabra o mira todas las categorías."
                    : "Pronto subiremos productos nuevos. Vuelve en unos días."
              }
            >
              {(categoria || busquedaAplicada || soloFavoritos) && (
                <button type="button" className="btn btn--rosa" onClick={limpiar}>
                  Ver todo el catálogo
                </button>
              )}
            </AvisoGrande>
          )}

          {!error && !primeraCarga && visibles.length > 0 && (
            <div className="rejilla">
              {visibles.map((p, i) => (
                <TarjetaProducto
                  key={p.id}
                  producto={p}
                  indice={soloFavoritos ? i : i % POR_PAGINA}
                  favorito={favoritos.esFavorito(p.id)}
                  onVer={ver}
                  onFavorito={alternarFavorito}
                />
              ))}
            </div>
          )}

          {cargando && !primeraCarga && (
            <div className="cargador" role="status">
              <span className="bolitas" aria-hidden="true">
                <i style={{ ["--c" as string]: "#F4B6C8" }} />
                <i style={{ ["--c" as string]: "#F3D2B3" }} />
                <i style={{ ["--c" as string]: "#EBD9CC" }} />
              </span>
              Cargando más productos…
            </div>
          )}

          {!cargando && !error && hayMas && (
            <div className="centrado">
              <button type="button" className="btn btn--rosa" onClick={() => setPagina((n) => n + 1)}>
                Ver más productos
              </button>
            </div>
          )}
        </section>
      </main>
      <footer className="pie">
        <div className="envoltura">
          <b>Creaciones Gael</b>
          <span>Manualidades en fomix hechas a mano · © {new Date().getFullYear()}</span>
        </div>
      </footer>
      <Avisos avisos={avisos} />
      {abierto && (
        <DetalleProducto
          producto={abierto}
          numeroWhatsApp={numeroWhatsApp}
          favorito={favoritos.esFavorito(abierto.id)}
          onFavorito={alternarFavorito}
          onAvisar={avisar}
          onCerrar={cerrar}
        />
      )}
    </>
  );
}
