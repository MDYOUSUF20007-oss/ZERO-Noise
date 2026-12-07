import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // Ensures relative asset paths for GitHub Pages, WebViews, and local previews
  build: {
    chunkSizeWarningLimit: 1200,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            },
            {
              name: 'pdfjs',
              test: /[\\/]node_modules[\\/]pdfjs-dist[\\/]/,
            },
            {
              name: 'pdf-lib',
              test: /[\\/]node_modules[\\/]pdf-lib[\\/]/,
            },
          ],
        },
      },
    },
  },
})
