FROM node:22-alpine

WORKDIR /app

# Сначала зависимости — слой кэшируется, пока не меняется package.json.
COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund || npm install --no-audit --no-fund

COPY . .

# Значение нужно на этапе сборки (next build читает его при сборке страниц),
# реальный адрес БД подставляет docker compose на запуске.
ENV DATABASE_URL=postgresql://postgres:postgres@db:5432/app_db
RUN npm run build

EXPOSE 3000
# При первом старте создаём таблицы, затем поднимаем сервер.
CMD ["sh", "-c", "npx drizzle-kit push && npm start -- -H 0.0.0.0"]
