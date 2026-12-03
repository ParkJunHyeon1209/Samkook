import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { seoPages } from './build/seo.js'

export default defineConfig({
  plugins: [react(), seoPages()],
})
