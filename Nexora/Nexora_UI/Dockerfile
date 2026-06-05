# syntax=docker/dockerfile:1

# ---- Build stage: produce the static Vite bundle ----
FROM node:22-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Vite bakes env vars at build time. Railway passes service variables as build
# args automatically, so VITE_API_BASE_URL is available here.
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build

# ---- Runtime stage: serve the static files ----
FROM node:22-alpine
WORKDIR /app
RUN npm install -g serve
COPY --from=build /app/dist ./dist

# -s = SPA mode so client-side routes (e.g. /reset-password) don't 404.
# Railway provides PORT at runtime.
CMD ["sh", "-c", "serve -s dist -l ${PORT:-8080}"]
