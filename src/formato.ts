const moneda = new Intl.NumberFormat("es-EC", { style: "currency", currency: "USD" });

export function formatearPrecio(valor: number): string {
  return moneda.format(valor);
}

// Enlace para escribir a la tienda por WhatsApp con el producto ya mencionado
export function enlaceWhatsApp(numero: string, producto: { nombre: string; precio: number }): string | null {
  const limpio = numero.replace(/\D/g, "");
  if (limpio.length < 8) return null;
  const texto = `Hola, me interesa: ${producto.nombre} (${formatearPrecio(producto.precio)})`;
  return `https://wa.me/${limpio}?text=${encodeURIComponent(texto)}`;
}
