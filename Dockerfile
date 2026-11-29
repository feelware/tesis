# Imagen de producción del prototipo: una sola etapa para que el contenedor
# pueda compilar, aplicar migraciones y servir con el mismo código.
FROM node:22-bookworm-slim

WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Desde aquí en adelante la aplicación corre en producción, lo que también
# desactiva el "push" de esquema de Payload: el esquema se crea con migraciones.
ENV NODE_ENV=production
EXPOSE 3000

# `payload migrate` crea el esquema en un arranque limpio; en arranques
# siguientes la migración ya está registrada y no se repite.
CMD ["sh", "-c", "npm run migrate && npm run start"]
