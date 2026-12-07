import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative asset paths so the build works at any URL (GitHub Pages project
  // sites live under /<repo>/, Hugging Face static Spaces at the root).
  base: './',
})
