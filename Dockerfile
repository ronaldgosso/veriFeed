# syntax=docker/dockerfile:1
# Multi-stage Dockerfile for VeriFeed.
# Stage 1: build the React SPA (Vite + TypeScript).
# Stage 2: serve the SPA with nginx, proxying /api/ to the api service.

# ---------------- Stage 1: client build ----------------
FROM node:24-alpine AS client
WORKDIR /app/client
COPY client/package.json client/package-lock.json* ./
RUN npm ci --omit=dev --ignore-scripts || npm install --omit=dev --ignore-scripts
COPY client/ .
RUN npm run build

# ---------------- Stage 2: nginx runtime ----------------
FROM nginx:1.27-alpine AS runtime
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=client /app/client/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost/health || exit 1
CMD ["nginx", "-g", "daemon off;"]
