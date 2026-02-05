import express from 'express'
import pty from 'node-pty'
import { exec } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'
import http from 'http'
import fs from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.join(__dirname, '..')

async function waitForPort(host, port, timeout = 10000) {
  const start = Date.now()
  return new Promise((resolve, reject) => {
    const check = () => {
      const req = http.request({ host, port, timeout: 500, path: '/' }, () => {
        resolve(true)
      })
      req.on('error', () => {
        if (Date.now() - start > timeout) return reject(new Error('Timeout waiting for port'))
        setTimeout(check, 200)
      })
      req.end()
    }
    check()
  })
}

export async function startAuthUi(options = {}) {
  const app = express()
  const port = Number(options.port || process.env.PORT || 3000)
  const host = String(options.host || process.env.HOST || 'localhost')
  let basePath = String(options.basePath || process.env.BASE_PATH || '/auth')
  if (!basePath.startsWith('/')) basePath = '/' + basePath
  basePath = basePath.replace(/\/+$/, '')

  let authPty = null
  let lastAuthorizeUrl = null
  let oauthFinished = false
  let currentProvider = null

  app.use(express.json())
  const staticRoot = fs.existsSync(path.join(rootDir, 'dist')) ? path.join(rootDir, 'dist') : path.join(rootDir, 'public')
  app.use(basePath, express.static(staticRoot))

  app.get(basePath, (req, res) => {
    res.redirect(`${basePath}/`)
  })
  app.get(`${basePath}/`, (req, res) => {
    res.sendFile(path.join(staticRoot, 'index.html'))
  })

  function resolveAuthCommand(provider, method, setDefault) {
    const args = ['models', 'auth', 'login', '--provider', provider]
    if (method && typeof method === 'string') {
      args.push('--method', method)
    }
    if (setDefault) {
      args.push('--set-default')
    }
    return args
  }

  function pickAuthorizeUrl(text) {
    const urls = text.match(/https?:\/\/[^\s)]+/g) || []
    const allowHosts = [
      'chat.qwen.ai',
      'api.minimax.io',
      'api.minimaxi.com',
      'accounts.google.com',
      'openai.com',
      'auth.openai.com',
    ]
    for (const u of urls) {
      try {
        const url = new URL(u)
        const host = url.host.toLowerCase()
        if (allowHosts.some((h) => host.includes(h))) {
          return url.toString()
        }
      } catch {}
    }
    const qwen = text.match(/https:\/\/chat\.qwen\.ai\/authorize\?[^\s]+/)
    return qwen ? qwen[0] : null
  }

  app.post(`${basePath}/run`, (req, res) => {
    if (authPty) return res.json({ error: 'auth already running' })
    oauthFinished = false
    lastAuthorizeUrl = null
    currentProvider = null
    const provider = String(req.body?.provider || 'qwen-portal')
    const method = req.body?.method ? String(req.body.method) : undefined
    const setDefault = Boolean(req.body?.setDefault)
    currentProvider = provider
    const args = resolveAuthCommand(provider, method, setDefault)

    authPty = pty.spawn(
      '/home/linuxbrew/.linuxbrew/bin/openclaw',
      args,
      { name: 'xterm-color', cols: 80, rows: 30, cwd: '/root', env: process.env }
    )
    authPty.onData((data) => {
      const text = data.toString()
      const url = pickAuthorizeUrl(text)
      if (url) {
        lastAuthorizeUrl = url
        process.stdout.write('🔗 authorize url captured: ' + lastAuthorizeUrl + '\n')
      }
      process.stdout.write(text)
    })
    authPty.onExit(async () => {
      authPty = null
      oauthFinished = true
      process.stdout.write(`✅ OAuth finished (${currentProvider || 'unknown'})\n`)
      exec('/start.sh restart', async () => {
        process.stdout.write('🚀 gateway restart triggered\n')
        try {
          await waitForPort('localhost', 18789, 15000)
          process.stdout.write('✅ gateway ready on port 18789\n')
        } catch (err) {
          process.stderr.write('⚠️ gateway did not become ready in time\n')
        }
      })
    })
    res.json({ ok: true })
  })

  app.get(`${basePath}/url`, (req, res) => {
    res.json({ url: lastAuthorizeUrl, finished: oauthFinished })
  })

  app.get(`${basePath}/providers`, (req, res) => {
    res.json({
      providers: [
        { id: 'qwen-portal', name: 'Qwen (Portal OAuth)' },
        { id: 'openai-codex', name: 'OpenAI Codex OAuth' },
        { id: 'minimax-portal', name: 'MiniMax OAuth' },
        { id: 'google-antigravity', name: 'Google Antigravity OAuth' },
        { id: 'google-gemini-cli', name: 'Google Gemini CLI OAuth' },
      ],
      methods: {
        'minimax-portal': [
          { id: 'oauth', name: 'Global' },
          { id: 'oauth-cn', name: 'CN' },
        ],
      },
    })
  })

  return new Promise((resolve) => {
    const server = app.listen(port, host, () => {
      process.stdout.write(`🚀 clawdbot-auth-ui listening on http://${host}:${port}\n`)
      resolve({ app, server })
    })
  })
}
