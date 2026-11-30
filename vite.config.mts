import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  server: {
    port: 3000,
  },
  resolve: {
    tsconfigPaths: true,
    // Guarantee a single React instance (prevents "Invalid hook call / reading 'useContext'").
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    // Pre-bundle everything up front, including deps that are only reached through
    // dynamic import(). Otherwise Vite discovers them mid-session, re-optimizes, and a
    // page that already loaded the old bundle ends up with two copies of React.
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      '@base-ui/react',
      '@base-ui/react/button',
      '@base-ui/react/dialog',
      '@base-ui/react/menu',
      '@base-ui/react/popover',
      'lucide-react',
      'sonner',
      'cn',
      'class-variance-authority',
      '@editorjs/editorjs',
      '@editorjs/paragraph',
      '@editorjs/list',
      '@editorjs/table',
      '@editorjs/delimiter',
      'editorjs-undo',
    ],
  },
  plugins: [
    tanstackStart(),
    tailwindcss(),
    nitro(),
    // react's vite plugin must come after start's vite plugin
    viteReact(),
  ],
})