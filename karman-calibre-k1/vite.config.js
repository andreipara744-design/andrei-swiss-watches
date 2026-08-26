import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/* PERF (prod): code-splitting pe vendori grei — parse/compile paralel,
   cache-uri separate, first paint nu asteapta tot bundle-ul. */
export default defineConfig({
  plugins: [react()],
  server: { port: 5174, open: false },
  build: {
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          fiber: ['@react-three/fiber', '@react-three/drei'],
          postfx: ['@react-three/postprocessing', 'postprocessing'],
          motion: ['gsap', 'lenis'],
          react: ['react', 'react-dom'],
        },
      },
    },
  },
})
