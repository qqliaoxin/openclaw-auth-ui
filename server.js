import express from 'express';
import pty from 'node-pty';
import { exec } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import http from 'http';
import fs from 'fs';

const app = express();
const argvPortArg = process.argv.find(a => a.startsWith('--port='));
const argvPort = argvPortArg ? Number(argvPortArg.split('=')[1]) : undefined;
const PORT = Number(process.env.PORT || argvPort || 3000);
const argvHostArg = process.argv.find(a => a.startsWith('--host='));
const argvHost = argvHostArg ? String(argvHostArg.split('=')[1]) : undefined;
const HOST = String(process.env.HOST || argvHost || 'localhost');
const argvBaseArg = process.argv.find(a => a.startsWith('--base-path=') || a.startsWith('--basePath='));
const argvBase = argvBaseArg ? String(argvBaseArg.split('=')[1]) : undefined;
let BASE_PATH = String(process.env.BASE_PATH || argvBase || '/auth');
if (!BASE_PATH.startsWith('/')) BASE_PATH = '/' + BASE_PATH;
BASE_PATH = BASE_PATH.replace(/\/+$/, '');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let authPty = null;
let lastAuthorizeUrl = null;
let oauthFinished = false;
let currentProvider = null;

// 等待指定端口就绪
async function waitForPort(host, port, timeout = 10000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      const req = http.request({ host, port, timeout: 500, path: '/' }, (res) => {
        resolve(true);
      });
      req.on('error', () => {
        if (Date.now() - start > timeout) return reject(new Error('Timeout waiting for port'));
        setTimeout(check, 200); // 每 200ms 再试一次
      });
      req.end();
    };
    check();
  });
}

app.use(express.json());
const staticRoot = fs.existsSync(path.join(__dirname, 'dist'))
  ? path.join(__dirname, 'dist')
  : path.join(__dirname, 'public');
app.use(BASE_PATH, express.static(staticRoot));

app.get(BASE_PATH, (req, res) => {
  res.redirect(`${BASE_PATH}/`);
});
app.get(`${BASE_PATH}/`, (req, res) => {
  res.sendFile(path.join(staticRoot, 'index.html'));
});

function resolveAuthCommand(provider, method, setDefault) {
  const args = ['models', 'auth', 'login', '--provider', provider];
  if (method && typeof method === 'string') {
    args.push('--method', method);
  }
  if (setDefault) {
    args.push('--set-default');
  }
  return args;
}

function pickAuthorizeUrl(text) {
  const urls = text.match(/https?:\/\/[^\s)]+/g) || [];
  const allowHosts = [
    'chat.qwen.ai',
    'api.minimax.io',
    'api.minimaxi.com',
    'accounts.google.com',
    'openai.com',
    'auth.openai.com',
  ];
  for (const u of urls) {
    try {
      const url = new URL(u);
      const host = url.host.toLowerCase();
      if (allowHosts.some((h) => host.includes(h))) {
        return url.toString();
      }
    } catch {}
  }
  // Qwen 旧正则回退
  const qwen = text.match(/https:\/\/chat\.qwen\.ai\/authorize\?[^\s]+/);
  return qwen ? qwen[0] : null;
}

// 启动 OAuth PTY
app.post(`${BASE_PATH}/run`, (req, res) => {
  if (authPty) return res.json({ error: 'auth already running' });

  oauthFinished = false;
  lastAuthorizeUrl = null;
  currentProvider = null;

  const provider = String(req.body?.provider || 'qwen-portal');
  const method = req.body?.method ? String(req.body.method) : undefined;
  const setDefault = Boolean(req.body?.setDefault);
  currentProvider = provider;

  const args = resolveAuthCommand(provider, method, setDefault);

  authPty = pty.spawn('openclaw', args, {
    name: 'xterm-color',
    cols: 80,
    rows: 30,
    cwd: '/root',
    env: process.env
  });

  authPty.onData((data) => {
    const text = data.toString();
    const url = pickAuthorizeUrl(text);
    if (url) {
      lastAuthorizeUrl = url;
      console.log('🔗 authorize url captured:', lastAuthorizeUrl);
    }
    process.stdout.write(text);
  });

  authPty.onExit(async () => {
    authPty = null;
    oauthFinished = true;
    console.log(`✅ OAuth finished (${currentProvider || 'unknown'})`);

    // OAuth 完成后重启 gateway
    exec('/start.sh restart', async () => {
      console.log('🚀 gateway restart triggered');

      try {
        // 等待 18789 端口就绪
        await waitForPort('localhost', 18789, 15000);
        console.log('✅ gateway ready on port 18789');
      } catch (err) {
        console.error('⚠️ gateway did not become ready in time', err);
      }
    });
  });

  res.json({ ok: true });
});

// 前端轮询获取 OAuth URL
app.get(`${BASE_PATH}/url`, (req, res) => {
  res.json({ url: lastAuthorizeUrl, finished: oauthFinished });
});

// 提供商列表（用于前端下拉）
app.get(`${BASE_PATH}/providers`, (req, res) => {
  res.json({
    providers: [
      { id: 'qwen-portal', name: 'Qwen (Portal OAuth)' },
      // { id: 'openai-codex', name: 'OpenAI Codex OAuth' },
      // { id: 'minimax-portal', name: 'MiniMax OAuth' },
      // { id: 'google-antigravity', name: 'Google Antigravity OAuth' },
      // { id: 'google-gemini-cli', name: 'Google Gemini CLI OAuth' },
    ],
    methods: {
      // 仅 MiniMax 暴露区域选择
      'minimax-portal': [
        { id: 'oauth', name: 'Global' },
        { id: 'oauth-cn', name: 'CN' },
      ],
    },
  });
});


app.listen(PORT, HOST, () => {
  console.log(`🚀 clawdbot-auth-ui listening on http://${HOST}:${PORT}`);
});
