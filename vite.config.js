import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Relative base so the built site works on any GitHub Pages repo subpath
  base: './',
  plugins: [
    vue(),
    tailwindcss(),
  ],
})
