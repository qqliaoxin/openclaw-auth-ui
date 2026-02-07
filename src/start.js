import express from "express";
import fs from "fs";
import http from "http";
import pty from "node-pty";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, "..");

async function waitForPort(host, port, timeout = 10000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      const req = http.request({ host, port, timeout: 500, path: "/" }, (_res) => {
        resolve(true);
      });
      req.on("error", () => {
        if (Date.now() - start > timeout) {
          return reject(new Error("Timeout waiting for port"));
        }
        setTimeout(check, 200);
      });
      req.end();
    };
    check();
  });
}

function quickCheckPort(host, port) {
  return new Promise((resolve) => {
    const req = http.request({ host, port, timeout: 500, path: "/" }, (_res) => {
      resolve(true);
    });
    req.on("error", () => resolve(false));
    req.end();
  });
}

export async function startAuthUi(options = {}) {
  const app = express();
  const port = Number(options.port || process.env.PORT || 3000);
  const host = String(options.host || process.env.HOST || "localhost");
  let basePath = String(options.basePath || process.env.BASE_PATH || "/auth");
  if (!basePath.startsWith("/")) {
    basePath = "/" + basePath;
  }
  basePath = basePath.replace(/\/+$/, "");

  let authPty = null;
  let lastAuthorizeUrl = null;
  let oauthFinished = false;
  let currentProvider = null;
  let currentRestartMode = "shell";
  let apiKeyTask = { running: false, finished: false, error: null, status: null };
  let appConfigTask = { running: false, finished: false, error: null, status: null };
  let restartTask = { running: false, finished: false, error: null, status: null };

  const API_KEY_PROVIDERS = {
    openai: { envKey: "OPENAI_API_KEY" },
    anthropic: { envKey: "ANTHROPIC_API_KEY" },
    openrouter: { envKey: "OPENROUTER_API_KEY" },
    google: { envKey: "GEMINI_API_KEY" },
    zai: { envKey: "ZAI_API_KEY" },
    minimax: { envKey: "MINIMAX_API_KEY" },
  };

  const APP_CONFIGS = {
    feishu: {
      commands: ({ appIdValue, appSecret }) => [
        {
          label: "install feishu",
          command: "openclaw",
          args: ["plugins", "install", "@m1heng-clawd/feishu"],
        },
        {
          label: "set feishu appId",
          command: "openclaw",
          args: ["config", "set", "channels.feishu.appId", appIdValue],
        },
        {
          label: "set feishu appSecret",
          command: "openclaw",
          args: ["config", "set", "channels.feishu.appSecret", appSecret],
        },
        {
          label: "enable feishu",
          command: "openclaw",
          args: ["config", "set", "channels.feishu.enabled", "true"],
        },
      ],
      required: ["appIdValue", "appSecret"],
    },
    telegram: {
      commands: ({ botToken }) => [
        {
          label: "set telegram token",
          command: "openclaw",
          args: ["config", "set", "channels.telegram.botToken", botToken],
        },
        {
          label: "enable telegram",
          command: "openclaw",
          args: ["config", "set", "channels.telegram.enabled", "true"],
        },
      ],
      required: ["botToken"],
    },
    discord: {
      commands: ({ botToken }) => [
        {
          label: "set discord token",
          command: "openclaw",
          args: ["config", "set", "channels.discord.token", botToken],
        },
        {
          label: "enable discord",
          command: "openclaw",
          args: ["config", "set", "channels.discord.enabled", "true"],
        },
      ],
      required: ["botToken"],
    },
    slack: {
      commands: ({ appToken, botToken }) => [
        {
          label: "set slack appToken",
          command: "openclaw",
          args: ["config", "set", "channels.slack.appToken", appToken],
        },
        {
          label: "set slack botToken",
          command: "openclaw",
          args: ["config", "set", "channels.slack.botToken", botToken],
        },
        {
          label: "enable slack",
          command: "openclaw",
          args: ["config", "set", "channels.slack.enabled", "true"],
        },
      ],
      required: ["appToken", "botToken"],
    },
    whatsapp: {
      commands: () => [
        {
          label: "enable whatsapp",
          command: "openclaw",
          args: ["config", "set", "channels.whatsapp.enabled", "true"],
        },
        {
          label: "login whatsapp",
          command: "openclaw",
          args: ["channels", "login", "--channel", "whatsapp"],
        },
      ],
      required: [],
    },
  };

  app.use(express.json());
  const staticRoot = fs.existsSync(path.join(rootDir, "dist"))
    ? path.join(rootDir, "dist")
    : path.join(rootDir, "public");
  app.use(basePath, express.static(staticRoot));

  app.get(basePath, (req, res) => {
    res.redirect(`${basePath}/`);
  });
  app.get(`${basePath}/`, (req, res) => {
    res.sendFile(path.join(staticRoot, "index.html"));
  });

  function resolveAuthCommand(provider, method, setDefault) {
    const args = ["models", "auth", "login", "--provider", provider];
    if (method && typeof method === "string") {
      args.push("--method", method);
    }
    if (setDefault) {
      args.push("--set-default");
    }
    return args;
  }

  function pickAuthorizeUrl(text) {
    const urls = text.match(/https?:\/\/[^\s)]+/g) || [];
    const allowHosts = [
      "chat.qwen.ai",
      "api.minimax.io",
      "api.minimaxi.com",
      "accounts.google.com",
      "openai.com",
      "auth.openai.com",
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
    const qwen = text.match(/https:\/\/chat\.qwen\.ai\/authorize\?[^\s]+/);
    return qwen ? qwen[0] : null;
  }

  function runPtyCommand(command, args) {
    return new Promise((resolve) => {
      const proc = pty.spawn(command, args, {
        name: "xterm-color",
        cols: 80,
        rows: 30,
        cwd: "/root",
        env: process.env,
      });
      proc.onData((data) => {
        process.stdout.write(data.toString());
      });
      proc.onExit(({ exitCode }) => resolve(exitCode));
    });
  }

  function resolveRestartMode(mode) {
    return mode === "gateway" ? "gateway" : "shell";
  }

  function runRestart(mode) {
    const restartMode = resolveRestartMode(mode);
    if (restartMode === "gateway") {
      return runPtyCommand("openclaw", ["gateway", "restart"]);
    }
    return runPtyCommand("/start.sh", ["restart"]);
  }

  function startTask(task, commands, restartMode) {
    if (task.running) {
      return false;
    }
    task.running = true;
    task.finished = false;
    task.error = null;
    task.status = null;
    (async () => {
      for (const step of commands) {
        task.status = step.label;
        const code = await runPtyCommand(step.command, step.args);
        if (code !== 0) {
          task.error = step.label;
          task.running = false;
          task.finished = true;
          return;
        }
      }
      task.status = "restart";
      const restartCode = await runRestart(restartMode);
      if (restartCode !== 0) {
        task.error = "restart";
      }
      task.running = false;
      task.finished = true;
      task.status = "done";
    })();
    return true;
  }

  function startRestartTask(task, restartMode) {
    if (task.running) {
      return false;
    }
    task.running = true;
    task.finished = false;
    task.error = null;
    task.status = "restart";
    (async () => {
      const restartCode = await runRestart(restartMode);
      if (restartCode !== 0) {
        task.error = "restart";
      }
      task.running = false;
      task.finished = true;
      task.status = "done";
    })();
    return true;
  }

  app.post(`${basePath}/run`, (req, res) => {
    if (authPty) {
      return res.json({ error: "auth already running" });
    }
    oauthFinished = false;
    lastAuthorizeUrl = null;
    currentProvider = null;
    const provider = String(req.body?.provider || "qwen-portal");
    const method = req.body?.method ? String(req.body.method) : undefined;
    const setDefault = Boolean(req.body?.setDefault);
    currentRestartMode = resolveRestartMode(req.body?.restartMode);
    currentProvider = provider;
    const args = resolveAuthCommand(provider, method, setDefault);

    authPty = pty.spawn("openclaw", args, {
      name: "xterm-color",
      cols: 80,
      rows: 30,
      cwd: "/root",
      env: process.env,
    });
    authPty.onData((data) => {
      const text = data.toString();
      const url = pickAuthorizeUrl(text);
      if (url) {
        lastAuthorizeUrl = url;
        process.stdout.write("🔗 authorize url captured: " + lastAuthorizeUrl + "\n");
      }
      process.stdout.write(text);
    });
    authPty.onExit(async () => {
      authPty = null;
      oauthFinished = true;
      process.stdout.write(`✅ OAuth finished (${currentProvider || "unknown"})\n`);
      const restartCode = await runRestart(currentRestartMode);
      if (restartCode === 0) {
        process.stdout.write("🚀 gateway restart triggered\n");
        try {
          await waitForPort("localhost", 18789, 15000);
          process.stdout.write("✅ gateway ready on port 18789\n");
        } catch {
          process.stderr.write("⚠️ gateway did not become ready in time\n");
        }
      } else {
        process.stderr.write("⚠️ restart failed\n");
      }
    });
    res.json({ ok: true });
  });

  app.get(`${basePath}/url`, (req, res) => {
    res.json({ url: lastAuthorizeUrl, finished: oauthFinished });
  });

  app.post(`${basePath}/api-key/run`, (req, res) => {
    if (apiKeyTask.running || appConfigTask.running) {
      return res.json({ error: "task already running" });
    }
    const provider = String(req.body?.provider || "");
    const model = String(req.body?.model || "").trim();
    const apiKey = String(req.body?.apiKey || "").trim();
    const restartMode = resolveRestartMode(req.body?.restartMode);
    const providerConfig = API_KEY_PROVIDERS[provider];
    if (!providerConfig || !model || !apiKey) {
      return res.json({ error: "invalid request" });
    }
    const commands = [
      {
        label: "set api key",
        command: "openclaw",
        args: ["config", "set", `env.${providerConfig.envKey}`, apiKey],
      },
      { label: "set model", command: "openclaw", args: ["models", "set", model] },
    ];
    startTask(apiKeyTask, commands, restartMode);
    res.json({ ok: true });
  });

  app.get(`${basePath}/api-key/status`, (req, res) => {
    res.json(apiKeyTask);
  });

  app.post(`${basePath}/app-config/run`, (req, res) => {
    if (apiKeyTask.running || appConfigTask.running) {
      return res.json({ error: "task already running" });
    }
    const appId = String(req.body?.appId || "");
    const config = APP_CONFIGS[appId];
    if (!config) {
      return res.json({ error: "invalid app" });
    }
    const restartMode = resolveRestartMode(req.body?.restartMode);
    const payload = { ...req.body };
    for (const field of config.required) {
      if (!payload[field]) {
        return res.json({ error: "missing fields" });
      }
    }
    const commands = config.commands(payload);
    startTask(appConfigTask, commands, restartMode);
    res.json({ ok: true });
  });

  app.get(`${basePath}/app-config/status`, (req, res) => {
    res.json(appConfigTask);
  });

  app.post(`${basePath}/restart/run`, (req, res) => {
    if (restartTask.running) {
      return res.json({ error: "task already running" });
    }
    const restartMode = resolveRestartMode(req.body?.restartMode);
    startRestartTask(restartTask, restartMode);
    res.json({ ok: true });
  });

  app.get(`${basePath}/restart/status`, (req, res) => {
    res.json(restartTask);
  });

  app.get(`${basePath}/providers`, (req, res) => {
    res.json({
      providers: [
        { id: "qwen-portal", name: "Qwen (Portal OAuth)" },
        { id: "openai-codex", name: "OpenAI Codex OAuth" },
        { id: "minimax-portal", name: "MiniMax OAuth" },
        { id: "google-antigravity", name: "Google Antigravity OAuth" },
        { id: "google-gemini-cli", name: "Google Gemini CLI OAuth" },
      ],
      methods: {
        "minimax-portal": [
          { id: "oauth", name: "Global" },
          { id: "oauth-cn", name: "CN" },
        ],
      },
    });
  });

  app.get(`${basePath}/gateway/status`, async (req, res) => {
    const ready = await quickCheckPort("127.0.0.1", 18789);
    res.json({ ready });
  });

  return new Promise((resolve) => {
    const server = app.listen(port, host, () => {
      process.stdout.write(`🚀 openclaw-auth-ui listening on http://${host}:${port}\n`);
      resolve({ app, server });
    });
  });
}
