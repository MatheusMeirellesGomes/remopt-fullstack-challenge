# ---------- 1) Dependências (inclui as de desenvolvimento, usadas no build e nos testes)
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---------- 2) Testes: docker compose --profile test run --rm backend-tests
FROM deps AS test
COPY . .
CMD ["npm", "test"]

# ---------- 3) Build: compila TypeScript -> JavaScript (pasta dist)
FROM deps AS build
COPY . .
RUN npm run build

# ---------- 4) Imagem final, enxuta: só dependências de produção + dist
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3001
# Ao iniciar, o servidor roda as migrations e os seeders e depois sobe a API
CMD ["node", "dist/server.js"]
