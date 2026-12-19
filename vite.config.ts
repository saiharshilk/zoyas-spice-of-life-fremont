/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { headTags } from './src/content/head';
import { t } from './src/content/i18n';
import { BASE_PATH } from './src/content/site';

export default defineConfig({
  base: BASE_PATH,
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'business-head',
      transformIndexHtml: (html) =>
        html.replace('<!--head-->', () => headTags()).replace('dir="ltr"', `dir="${t.dir}"`),
    },
  ],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  test: { environment: 'node' },
});
