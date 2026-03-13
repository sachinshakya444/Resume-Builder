import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // Ensure this line exists

export default defineConfig({
  plugins: [
    tailwindcss(), // Tailwind plugin ko hamesha pehle rakhein
    react(),
  ],
})