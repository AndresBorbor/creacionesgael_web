# syntax=docker/dockerfile:1
# Imagen de la web (catálogo) de Creaciones Gael.
#   dev  : servidor de Vite con recarga en caliente (docker compose watch sincroniza src/)
#   prod : archivos estáticos servidos por nginx sin privilegios (puerto 8080)
# Todo lo VITE_* queda dentro del JavaScript compilado y es público: nunca claves aquí.

ARG NODE_VERSION=24

FROM node:${NODE_VERSION}-alpine AS deps
WORKDIR /app
ENV NPM_CONFIG_UPDATE_NOTIFIER=false \
    NPM_CONFIG_FUND=false
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

# ---------- desarrollo ----------
FROM deps AS dev
COPY . .
EXPOSE 5173
CMD ["npx", "vite", "--host", "0.0.0.0", "--port", "5173", "--strictPort"]

# ---------- compilación ----------
FROM deps AS build
ARG VITE_API_URL=http://localhost:3001
ARG VITE_WHATSAPP_NUMERO=
ARG VITE_SITE_URL=
ARG VITE_CORREO_CONTACTO=
# Páginas por producto (scripts/prerender.mjs): de dónde leerlos al compilar. Si la API
# no responde, el build sigue y solo genera portada y páginas legales.
ARG PRERENDER_API_URL=
ARG GOOGLE_SITE_VERIFICATION=
ENV VITE_API_URL=${VITE_API_URL} \
    VITE_WHATSAPP_NUMERO=${VITE_WHATSAPP_NUMERO} \
    VITE_SITE_URL=${VITE_SITE_URL} \
    VITE_CORREO_CONTACTO=${VITE_CORREO_CONTACTO} \
    PRERENDER_API_URL=${PRERENDER_API_URL} \
    GOOGLE_SITE_VERIFICATION=${GOOGLE_SITE_VERIFICATION}
COPY . .
RUN npm run build

# ---------- producción ----------
FROM nginxinc/nginx-unprivileged:1.27-alpine AS prod
# Orígenes extra para la CSP (solo en local: API y Storage por http). Vacíos = misma
# política que vercel.json.
ENV CSP_CONNECT_EXTRA="" \
    CSP_IMG_EXTRA="" \
    CSP_UPGRADE="upgrade-insecure-requests"
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY docker/cabeceras.inc.template /etc/nginx/templates/cabeceras.inc.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/salud >/dev/null || exit 1
