# ---------- 1) Dependências
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---------- 2) Testes: docker compose --profile test run --rm frontend-tests
FROM deps AS test
COPY . .
CMD ["npm", "test"]

# ---------- 3) Build do Next.js
FROM deps AS build
COPY . .
# Endereço da API usado pelo NAVEGADOR (por isso localhost, e não "backend")
ARG NEXT_PUBLIC_API_URL=http://localhost:3001/api
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ---------- 4) Imagem final: só o servidor "standalone" gerado pelo Next
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
