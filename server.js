import app from './src/index.js'

Bun.serve({ fetch: app.fetch })