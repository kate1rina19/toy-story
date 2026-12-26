import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode, command }) => ({
  base: command === 'serve' ? '/' : mode === 'native' ? './' : '/toy-story/',
  plugins: [react(), tailwindcss()],
}));
