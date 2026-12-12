const moneda = new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" });

export function formatearPrecio(valor: number): string {
  return moneda.format(valor);
}

export function quitarTildes(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

interface DatosPedido {
  nombre: string;
  precio: number;
  cantidad?: number;
  enlace?: string;
}

// Enlace para escribir a la tienda por WhatsApp con el pedido ya escrito
export function enlaceWhatsApp(numero: string, pedido: DatosPedido): string | null {
  const limpio = numero.replace(/\D/g, "");
  if (limpio.length < 8) return null;
  const cantidad = Math.max(1, pedido.cantidad ?? 1);
  const total = formatearPrecio(pedido.precio * cantidad);
  let texto = `Hola, quiero ${cantidad} × ${pedido.nombre} (total ${total}).`;
  if (pedido.enlace) texto += ` Lo vi aquí: ${pedido.enlace}`;
  return `https://wa.me/${limpio}?text=${encodeURIComponent(texto)}`;
}
