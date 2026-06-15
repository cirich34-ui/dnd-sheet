# Dockerfile — собирает и запускает «Лист персонажа» в одном контейнере.
# Node 22 нужен из-за встроенного модуля node:sqlite (требует >= 22.5).
FROM node:22-slim

WORKDIR /app

# Сначала только манифесты — для кеша зависимостей
COPY package.json ./
COPY server/package.json ./server/
COPY client/package.json ./client/

# Установка зависимостей всех воркспейсов
RUN npm install

# Копируем остальной код
COPY . .

# Собираем клиент (Vite -> client/dist)
RUN npm run build

# Папка для базы данных (том)
RUN mkdir -p /app/server/data

ENV PORT=3001
EXPOSE 3001

# Сервер раздаёт собранный клиент и API с одного порта
CMD ["npm", "start"]
