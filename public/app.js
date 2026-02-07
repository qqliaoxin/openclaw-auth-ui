const startBtn = document.getElementById("startBtn");
const statusEl = document.getElementById("status");
const titleEl = document.getElementById("title");
const descEl = document.getElementById("desc");
const tabs = Array.from(document.querySelectorAll(".tab"));
const oauthSection = document.getElementById("oauthSection");
const apiKeySection = document.getElementById("apiKeySection");
const appsSection = document.getElementById("appsSection");
const providerSelect = document.getElementById("providerSelect");
const methodSelectWrap = document.getElementById("methodSelectWrap");
const methodSelect = document.getElementById("methodSelect");
const providerLabel = document.getElementById("providerLabel");
const methodLabel = document.getElementById("methodLabel");
const apiProviderSelect = document.getElementById("apiProviderSelect");
const apiModelSelect = document.getElementById("apiModelSelect");
const apiModelInput = document.getElementById("apiModelInput");
const apiKeyInput = document.getElementById("apiKeyInput");
const apiKeyBtn = document.getElementById("apiKeyBtn");
const apiKeyStatus = document.getElementById("apiKeyStatus");
const apiProviderLabel = document.getElementById("apiProviderLabel");
const apiModelLabel = document.getElementById("apiModelLabel");
const apiKeyLabel = document.getElementById("apiKeyLabel");
const appSelect = document.getElementById("appSelect");
const appBtn = document.getElementById("appBtn");
const appStatus = document.getElementById("appStatus");
const appLabel = document.getElementById("appLabel");
const feishuFields = document.getElementById("feishuFields");
const telegramFields = document.getElementById("telegramFields");
const discordFields = document.getElementById("discordFields");
const slackFields = document.getElementById("slackFields");
const whatsappFields = document.getElementById("whatsappFields");
const feishuAppId = document.getElementById("feishuAppId");
const feishuAppSecret = document.getElementById("feishuAppSecret");
const telegramToken = document.getElementById("telegramToken");
const discordToken = document.getElementById("discordToken");
const slackAppToken = document.getElementById("slackAppToken");
const slackBotToken = document.getElementById("slackBotToken");
const feishuAppIdLabel = document.getElementById("feishuAppIdLabel");
const feishuAppSecretLabel = document.getElementById("feishuAppSecretLabel");
const telegramTokenLabel = document.getElementById("telegramTokenLabel");
const discordTokenLabel = document.getElementById("discordTokenLabel");
const slackAppTokenLabel = document.getElementById("slackAppTokenLabel");
const slackBotTokenLabel = document.getElementById("slackBotTokenLabel");
const whatsappHint = document.getElementById("whatsappHint");
const whatsappNote = document.getElementById("whatsappNote");
const homeBtn = document.getElementById("homeBtn");
const filesBtn = document.getElementById("filesBtn");
const terminalBtn = document.getElementById("terminalBtn");
const restartSelect = document.getElementById("restartSelect");
const restartBtn = document.getElementById("restartBtn");

const userLang = navigator.language || navigator.userLanguage;
const isChinese = userLang.startsWith("zh");

const texts = {
  zh: {
    title: "OpenClaw 模型授权中心",
    descOAuth: "选择提供商后点击下方按钮生成授权链接。完成授权后将自动启动服务并跳转。",
    descApiKey: "选择模型并输入 API Key，确认后自动写入配置并重启服务。",
    descApps: "选择应用后填写必要配置，确认后自动写入配置并重启服务。",
    startBtn: "开始授权",
    apiKeyBtn: "确认并配置",
    appBtn: "确认并配置",
    tabOauth: "OAuth 授权",
    tabApiKey: "API Key",
    tabApps: "应用配置",
    providerLabel: "提供商",
    methodLabel: "方式",
    apiProviderLabel: "提供商",
    apiModelLabel: "模型",
    apiKeyLabel: "API Key",
    appLabel: "应用",
    feishuAppId: "App ID",
    feishuAppSecret: "App Secret",
    telegramToken: "Bot Token",
    discordToken: "Bot Token",
    slackAppToken: "App Token",
    slackBotToken: "Bot Token",
    whatsappHint: "扫码登录",
    whatsappNote: "扫码登录将在终端显示二维码",
    homeBtn: "打开 OpenClaw 首页",
    filesBtn: "文件管理",
    terminalBtn: "终端",
    restartBtn: "重启服务",
    restartLabel: "重启方式",
    restartShell: "Shell 重启",
    restartGateway: "Gateway 重启",
    waiting: "准备中…",
    waitingOAuth: "🔄 正在启动授权流程…",
    urlGenerated: "📌 已生成授权链接，请在新窗口完成授权。",
    finishedWaiting: "⏳ 授权完成，正在准备服务…",
    serviceReady: "✅ 服务已就绪，即将跳转…",
    serviceTimeout: "⚠️ 服务启动超时，仍继续跳转…",
    configRunning: "🔧 正在应用配置…",
    configDone: "✅ 配置完成，服务已重启",
    configFail: "⚠️ 配置失败，请检查输入或重试",
    configMissing: "⚠️ 请填写完整信息",
    configWaiting: "⏳ 配置执行中…",
  },
  en: {
    title: "OpenClaw Authorization Center",
    descOAuth:
      "Choose a provider, then click the button to generate the authorization link. The service will start and redirect automatically after authorization.",
    descApiKey:
      "Pick a model and enter your API key. We will apply config and restart the service.",
    descApps:
      "Select an app, enter required fields, and we will apply config and restart the service.",
    startBtn: "Start authorization",
    apiKeyBtn: "Apply configuration",
    appBtn: "Apply configuration",
    tabOauth: "OAuth",
    tabApiKey: "API Key",
    tabApps: "Apps",
    providerLabel: "Provider",
    methodLabel: "Method",
    apiProviderLabel: "Provider",
    apiModelLabel: "Model",
    apiKeyLabel: "API Key",
    appLabel: "App",
    feishuAppId: "App ID",
    feishuAppSecret: "App Secret",
    telegramToken: "Bot Token",
    discordToken: "Bot Token",
    slackAppToken: "App Token",
    slackBotToken: "Bot Token",
    whatsappHint: "QR Login",
    whatsappNote: "Scan the QR code shown in the terminal",
    homeBtn: "Open OpenClaw Home",
    filesBtn: "Files",
    terminalBtn: "Terminal",
    restartBtn: "Restart Service",
    restartLabel: "Restart",
    restartShell: "Shell restart",
    restartGateway: "Gateway restart",
    waiting: "Preparing…",
    waitingOAuth: "🔄 Starting authorization flow…",
    urlGenerated: "📌 Authorization link generated. Complete it in the new window.",
    finishedWaiting: "⏳ Authorization completed, preparing service…",
    serviceReady: "✅ Service ready, redirecting…",
    serviceTimeout: "⚠️ Service startup timeout, still redirecting…",
    configRunning: "🔧 Applying configuration…",
    configDone: "✅ Configuration applied, service restarted",
    configFail: "⚠️ Configuration failed, check inputs and retry",
    configMissing: "⚠️ Please fill in required fields",
    configWaiting: "⏳ Running configuration…",
  },
};

const lang = isChinese ? "zh" : "en";

titleEl.textContent = texts[lang].title;
descEl.textContent = texts[lang].descOAuth;
startBtn.textContent = texts[lang].startBtn;
statusEl.textContent = texts[lang].waiting;
providerLabel.textContent = texts[lang].providerLabel;
methodLabel.textContent = texts[lang].methodLabel;
apiProviderLabel.textContent = texts[lang].apiProviderLabel;
apiModelLabel.textContent = texts[lang].apiModelLabel;
apiKeyLabel.textContent = texts[lang].apiKeyLabel;
apiKeyBtn.textContent = texts[lang].apiKeyBtn;
appLabel.textContent = texts[lang].appLabel;
appBtn.textContent = texts[lang].appBtn;
feishuAppIdLabel.textContent = texts[lang].feishuAppId;
feishuAppSecretLabel.textContent = texts[lang].feishuAppSecret;
telegramTokenLabel.textContent = texts[lang].telegramToken;
discordTokenLabel.textContent = texts[lang].discordToken;
slackAppTokenLabel.textContent = texts[lang].slackAppToken;
slackBotTokenLabel.textContent = texts[lang].slackBotToken;
whatsappHint.textContent = texts[lang].whatsappHint;
whatsappNote.textContent = texts[lang].whatsappNote;
homeBtn.textContent = texts[lang].homeBtn;
filesBtn.textContent = texts[lang].filesBtn;
terminalBtn.textContent = texts[lang].terminalBtn;
restartBtn.textContent = texts[lang].restartBtn;
tabs[0].textContent = texts[lang].tabOauth;
tabs[1].textContent = texts[lang].tabApiKey;
tabs[2].textContent = texts[lang].tabApps;

const params = new URLSearchParams(window.location.search);
const gatewayToken = params.get("token");
const pathName = window.location.pathname;
const basePath = pathName.endsWith("/") ? pathName.slice(0, -1) : pathName;

const restartOptions = [
  { id: "shell", label: texts[lang].restartShell },
  { id: "gateway", label: texts[lang].restartGateway },
];
restartSelect.innerHTML = "";
for (const opt of restartOptions) {
  const option = document.createElement("option");
  option.value = opt.id;
  option.textContent = opt.label;
  restartSelect.appendChild(option);
}
restartSelect.value = "shell";

const apiProviders = [
  {
    id: "openai",
    name: "OpenAI",
    envKey: "OPENAI_API_KEY",
    models: ["openai/gpt-5.1-codex", "openai/gpt-5.2"],
  },
  {
    id: "anthropic",
    name: "Anthropic",
    envKey: "ANTHROPIC_API_KEY",
    models: ["anthropic/claude-opus-4-6", "anthropic/claude-sonnet-4-5"],
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    envKey: "OPENROUTER_API_KEY",
    models: ["openrouter/anthropic/claude-sonnet-4-5", "openrouter/openai/gpt-5.1-codex"],
  },
  {
    id: "google",
    name: "Google Gemini",
    envKey: "GEMINI_API_KEY",
    models: ["google/gemini-3-pro-preview", "google/gemini-3.0-flash"],
  },
  {
    id: "zai",
    name: "Z.AI",
    envKey: "ZAI_API_KEY",
    models: ["zai/glm-4.7", "zai/glm-4.6"],
  },
  {
    id: "minimax",
    name: "MiniMax",
    envKey: "MINIMAX_API_KEY",
    models: ["minimax/MiniMax-M2.1", "minimax/MiniMax-M2.1-lightning"],
  },
];

const appConfigs = [
  { id: "feishu", name: "Feishu (飞书)", fields: ["appId", "appSecret"] },
  { id: "telegram", name: "Telegram", fields: ["botToken"] },
  { id: "discord", name: "Discord", fields: ["botToken"] },
  { id: "slack", name: "Slack", fields: ["appToken", "botToken"] },
  { id: "whatsapp", name: "WhatsApp (QR Login)", fields: [] },
];

const sections = {
  oauth: oauthSection,
  apiKey: apiKeySection,
  apps: appsSection,
};

function setActiveTab(tabId) {
  tabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.tab === tabId);
  });
  Object.entries(sections).forEach(([key, el]) => {
    el.classList.toggle("active", key === tabId);
  });
  if (tabId === "oauth") {
    descEl.textContent = texts[lang].descOAuth;
  }
  if (tabId === "apiKey") {
    descEl.textContent = texts[lang].descApiKey;
  }
  if (tabId === "apps") {
    descEl.textContent = texts[lang].descApps;
  }
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => setActiveTab(tab.dataset.tab));
});

setActiveTab("oauth");

function renderApiProviders() {
  apiProviderSelect.innerHTML = "";
  for (const p of apiProviders) {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = p.name;
    apiProviderSelect.appendChild(opt);
  }
}

function renderApiModels(providerId) {
  const provider = apiProviders.find((p) => p.id === providerId) || apiProviders[0];
  apiModelSelect.innerHTML = "";
  for (const model of provider.models) {
    const opt = document.createElement("option");
    opt.value = model;
    opt.textContent = model;
    apiModelSelect.appendChild(opt);
  }
  const custom = document.createElement("option");
  custom.value = "custom";
  custom.textContent = lang === "zh" ? "自定义" : "Custom";
  apiModelSelect.appendChild(custom);
  apiModelInput.value = provider.models[0] || "";
  apiModelInput.style.display = "none";
}

apiProviderSelect.addEventListener("change", () => {
  renderApiModels(apiProviderSelect.value);
});

apiModelSelect.addEventListener("change", () => {
  if (apiModelSelect.value === "custom") {
    apiModelInput.style.display = "block";
  } else {
    apiModelInput.style.display = "none";
    apiModelInput.value = apiModelSelect.value;
  }
});

function renderApps() {
  appSelect.innerHTML = "";
  for (const app of appConfigs) {
    const opt = document.createElement("option");
    opt.value = app.id;
    opt.textContent = app.name;
    appSelect.appendChild(opt);
  }
}

function showAppFields(appId) {
  feishuFields.style.display = appId === "feishu" ? "block" : "none";
  telegramFields.style.display = appId === "telegram" ? "block" : "none";
  discordFields.style.display = appId === "discord" ? "block" : "none";
  slackFields.style.display = appId === "slack" ? "block" : "none";
  whatsappFields.style.display = appId === "whatsapp" ? "block" : "none";
}

appSelect.addEventListener("change", () => showAppFields(appSelect.value));

renderApiProviders();
renderApiModels(apiProviderSelect.value);
renderApps();
showAppFields(appSelect.value);

(async () => {
  try {
    const res = await fetch(`${basePath}/providers`);
    const j = await res.json();
    const providers = Array.isArray(j.providers) ? j.providers : [];
    providerSelect.innerHTML = "";
    for (const p of providers) {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name;
      providerSelect.appendChild(opt);
    }
    providerSelect.addEventListener("change", () => {
      const val = providerSelect.value;
      const methods = j.methods && j.methods[val];
      if (Array.isArray(methods) && methods.length > 0) {
        methodSelectWrap.style.display = "block";
        methodSelect.innerHTML = "";
        for (const m of methods) {
          const op = document.createElement("option");
          op.value = m.id;
          op.textContent = m.name;
          methodSelect.appendChild(op);
        }
      } else {
        methodSelectWrap.style.display = "none";
        methodSelect.innerHTML = "";
      }
    });
    providerSelect.dispatchEvent(new Event("change"));
  } catch {}
})();

const lockPage = () => {
  document.body.classList.add("locked");
  startBtn.disabled = true;
};

let openedAuthorizeUrl = null;

const checkGateway = async () => {
  try {
    const res = await fetch(`${basePath}/gateway/status`, { method: "GET" });
    const j = await res.json();
    return Boolean(j && j.ready);
  } catch {
    return false;
  }
};

const waitForGateway = (timeout = 15000, interval = 200) => {
  return new Promise((resolve) => {
    const start = Date.now();
    const check = async () => {
      if (await checkGateway()) {
        return resolve(true);
      }
      if (Date.now() - start > timeout) {
        return resolve(false);
      }
      setTimeout(check, interval);
    };
    check();
  });
};

startBtn.addEventListener("click", async () => {
  startBtn.disabled = true;
  statusEl.textContent = texts[lang].waitingOAuth;
  openedAuthorizeUrl = null;

  const payload = {
    provider: providerSelect.value || "qwen-portal",
    method: methodSelect.value || undefined,
    setDefault: true,
    restartMode: restartSelect.value,
  };
  await fetch(`${basePath}/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const timer = setInterval(async () => {
    const res = await fetch(`${basePath}/url`);
    const j = await res.json();

    if (j.url && openedAuthorizeUrl !== j.url) {
      openedAuthorizeUrl = j.url;
      window.open(j.url, "_blank");
      statusEl.textContent = texts[lang].urlGenerated;
    }

    // 已去除 Request id 相关逻辑

    if (j.finished) {
      clearInterval(timer);
      statusEl.textContent = texts[lang].finishedWaiting;

      lockPage();

      waitForGateway().then((ok) => {
        statusEl.textContent = ok ? texts[lang].serviceReady : texts[lang].serviceTimeout;

        let target = `/`;
        if (gatewayToken) {
          target += `?token=${encodeURIComponent(gatewayToken)}`;
        }
        window.location.href = target;
      });
    }
  }, 1000);
});

homeBtn.addEventListener("click", () => {
  let target = "/";
  if (gatewayToken) {
    target += `?token=${encodeURIComponent(gatewayToken)}`;
  }
  window.open(target, "_blank");
});
filesBtn.addEventListener("click", () => {
  window.open("/files", "_blank");
});
terminalBtn.addEventListener("click", () => {
  window.open("/terminal", "_blank");
});
restartBtn.addEventListener("click", async () => {
  restartBtn.disabled = true;
  const mode = restartSelect.value;
  const res = await fetch(`${basePath}/restart/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ restartMode: mode }),
  });
  const json = await res.json();
  if (json.error) {
    restartBtn.disabled = false;
    return;
  }
  restartBtn.disabled = false;
});

async function pollStatus(url, statusEl, doneText, buttonEl) {
  const timer = setInterval(async () => {
    const res = await fetch(url);
    const j = await res.json();
    if (j.error) {
      statusEl.textContent = texts[lang].configFail;
      clearInterval(timer);
      if (buttonEl) {
        buttonEl.disabled = false;
      }
      return;
    }
    if (j.running) {
      statusEl.textContent = j.status || texts[lang].configRunning;
      return;
    }
    if (j.finished) {
      statusEl.textContent = j.error ? texts[lang].configFail : doneText;
      clearInterval(timer);
      if (buttonEl) {
        buttonEl.disabled = false;
      }
    }
  }, 1000);
}

apiKeyBtn.addEventListener("click", async () => {
  const model =
    apiModelSelect.value === "custom" ? apiModelInput.value.trim() : apiModelSelect.value;
  const apiKey = apiKeyInput.value.trim();
  if (!model || !apiKey) {
    apiKeyStatus.textContent = texts[lang].configMissing;
    return;
  }
  apiKeyBtn.disabled = true;
  apiKeyStatus.textContent = texts[lang].configWaiting;
  const apiRes = await fetch(`${basePath}/api-key/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      provider: apiProviderSelect.value,
      model,
      apiKey,
      restartMode: restartSelect.value,
    }),
  });
  const apiJson = await apiRes.json();
  if (apiJson.error) {
    apiKeyStatus.textContent = texts[lang].configFail;
    apiKeyBtn.disabled = false;
    return;
  }
  pollStatus(`${basePath}/api-key/status`, apiKeyStatus, texts[lang].configDone, apiKeyBtn);
});

appBtn.addEventListener("click", async () => {
  const appId = appSelect.value;
  let payload = { appId, restartMode: restartSelect.value };
  if (appId === "feishu") {
    payload.appIdValue = feishuAppId.value.trim();
    payload.appSecret = feishuAppSecret.value.trim();
    if (!payload.appIdValue || !payload.appSecret) {
      appStatus.textContent = texts[lang].configMissing;
      return;
    }
  }
  if (appId === "telegram") {
    payload.botToken = telegramToken.value.trim();
    if (!payload.botToken) {
      appStatus.textContent = texts[lang].configMissing;
      return;
    }
  }
  if (appId === "discord") {
    payload.botToken = discordToken.value.trim();
    if (!payload.botToken) {
      appStatus.textContent = texts[lang].configMissing;
      return;
    }
  }
  if (appId === "slack") {
    payload.appToken = slackAppToken.value.trim();
    payload.botToken = slackBotToken.value.trim();
    if (!payload.appToken || !payload.botToken) {
      appStatus.textContent = texts[lang].configMissing;
      return;
    }
  }
  appBtn.disabled = true;
  appStatus.textContent = texts[lang].configWaiting;
  const appRes = await fetch(`${basePath}/app-config/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const appJson = await appRes.json();
  if (appJson.error) {
    appStatus.textContent = texts[lang].configFail;
    appBtn.disabled = false;
    return;
  }
  pollStatus(`${basePath}/app-config/status`, appStatus, texts[lang].configDone, appBtn);
});
