import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { cmsDevPlugin } from './server/dev-api.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const [key, value] of Object.entries(env)) {
    if (!process.env[key]) process.env[key] = value
  }

  return {
    plugins: [react(), cmsDevPlugin()],
  }
})
