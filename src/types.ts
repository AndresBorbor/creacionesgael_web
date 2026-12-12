// Mismos tipos que devuelve la API (creacionesgael_api)

export interface Categoria {
  id: string;
  nombre: string;
  slug: string;
  descripcion: string | null;
  orden: number;
}

export interface Imagen {
  id: string;
  url: string;
  orden: number;
  es_principal: boolean;
}

export interface Producto {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number | null;
  destacado: boolean;
  categoria: { id: string; nombre: string; slug: string } | null;
  imagenes: Imagen[];
  imagen_principal: string | null;
  creado_en: string;
}

export interface Pagina<T> {
  datos: T[];
  total: number;
  pagina: number;
  limite: number;
}
