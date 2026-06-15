// vite.config.js — настройки сборщика.
// Прокси перенаправляет запросы /api на наш сервер (порт 3001),
// поэтому в режиме разработки клиент и сервер работают как одно целое.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // слушать всю сеть — чтобы зайти с телефона по IP компьютера
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
