import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { realmPlugin } from './scripts/content.mjs'

export default defineConfig({ plugins: [react(), realmPlugin()] })
