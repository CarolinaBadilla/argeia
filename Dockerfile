# Etapa 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

# Pasamos la variable de entorno de Web3Forms en tiempo de build
ARG VITE_WEB3FORMS_KEY
ENV VITE_WEB3FORMS_KEY=$VITE_WEB3FORMS_KEY

RUN npm run build

# Etapa 2: Servidor web estático liviano
FROM nginx:alpine
# Si es Vite/React la carpeta es /app/dist; si es Next.js con output: 'export' es /app/out
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]