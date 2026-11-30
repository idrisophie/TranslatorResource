# --- Étape 1 : Build de l'application React (Vite) ---
FROM node:20-alpine AS build
WORKDIR /app

ARG VITE_API_URL=http://localhost:8080
ENV VITE_API_URL=$VITE_API_URL

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# --- Étape 2 : Serveur statique Nginx ---
FROM nginx:1.27-alpine
WORKDIR /usr/share/nginx/html

# Nettoyer la page par défaut de Nginx et copier le build Vite
RUN rm -rf ./*
COPY --from=build /app/dist .

# Optionnel : configuration SPA si vous utilisez des routes côté client
# COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]