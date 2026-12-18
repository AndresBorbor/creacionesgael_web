/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_WHATSAPP_NUMERO?: string;
  /** Dominio público (https://…), para URL canónicas, Open Graph y sitemap. */
  readonly VITE_SITE_URL?: string;
  /** Correo de contacto que aparece en Privacidad y Términos (opcional). */
  readonly VITE_CORREO_CONTACTO?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
