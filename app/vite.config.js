import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// singlefile inlines all JS/CSS into index.html so it works when
// opened directly from disk (file://) — Chrome blocks external
// module scripts on file:// pages otherwise.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: './'
})
