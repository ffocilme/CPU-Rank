import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.join(rootDir, 'src', 'data')
const allowedFiles = new Set(['badges.json', 'generaciones.json', 'members.json', 'ranks.json'])
const sessions = new Set()

function adminDataApi(adminUser, adminPassword) {
  return {
    name: 'cpu-admin-data-api',
    configureServer(server) {
      server.middlewares.use('/__admin/auth', async (req, res, next) => {
        if (req.method !== 'POST') return next()
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        try {
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8'))
          const valid = Boolean(adminUser && adminPassword) && body.user === adminUser && body.password === adminPassword
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          if (!valid) { res.statusCode = 401; res.end(JSON.stringify({ error: 'Credenciales inválidas' })); return }
          const token = `${Date.now()}-${Math.random().toString(36).slice(2)}`
          sessions.add(token)
          res.end(JSON.stringify({ ok: true, token }))
        } catch (error) { res.statusCode = 400; res.end(JSON.stringify({ error: error.message })) }
      })
      server.middlewares.use('/__admin/data', async (req, res, next) => {
        if (!sessions.has(req.headers['x-admin-token'])) { res.statusCode = 401; res.end('No autorizado'); return }
        const fileName = decodeURIComponent(req.url?.split('?')[0].replace(/^\//, '') || '')
        if (!allowedFiles.has(fileName)) return next()
        const filePath = path.join(dataDir, fileName)

        try {
          if (req.method === 'GET') {
            const content = await fs.readFile(filePath, 'utf8')
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(content)
            return
          }

          if (req.method === 'PUT') {
            const chunks = []
            for await (const chunk of req) chunks.push(chunk)
            const raw = Buffer.concat(chunks).toString('utf8')
            const parsed = JSON.parse(raw)
            await fs.writeFile(filePath, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8')
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(JSON.stringify({ ok: true, file: fileName }))
            return
          }

          res.statusCode = 405
          res.end('Method Not Allowed')
        } catch (error) {
          res.statusCode = error instanceof SyntaxError ? 400 : 500
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ error: error.message }))
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, rootDir, '')
  return { plugins: [react(), adminDataApi(env.ADMIN_USER, env.ADMIN_PASSWORD)] }
})
