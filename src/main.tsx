import "@fontsource/fredoka/500.css";
import "@fontsource/fredoka/600.css";
import "@fontsource/fredoka/700.css";
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/700.css";
import "@fontsource/nunito/800.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { PaginaLegal } from "./components/PaginaLegal";
import { paginaLegalEnRuta } from "./ruta";
import "./estilos.css";
import { aplicarTema, leerTemaGuardado } from "./hooks/useTema";

// Aplica el tema guardado antes de pintar, para evitar un parpadeo
const guardado = leerTemaGuardado();
aplicarTema(guardado, guardado === "oscuro");

const legal = paginaLegalEnRuta();

createRoot(document.getElementById("root")!).render(
  <StrictMode>{legal ? <PaginaLegal tipo={legal} /> : <App />}</StrictMode>,
);
