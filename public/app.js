const startBtn = document.getElementById('startBtn');
const statusEl = document.getElementById('status');
const titleEl = document.getElementById('title');
const descEl = document.getElementById('desc');
const providerSelect = document.getElementById('providerSelect');
const methodSelectWrap = document.getElementById('methodSelectWrap');
const methodSelect = document.getElementById('methodSelect');
const providerLabel = document.getElementById('providerLabel');
const methodLabel = document.getElementById('methodLabel');

const userLang = navigator.language || navigator.userLanguage;
const isChinese = userLang.startsWith('zh');

const texts = {
  zh: {
    title: '模型授权中心',
    desc: '选择提供商后点击下方按钮生成授权链接。完成授权后将自动启动服务并跳转。',
    startBtn: '开始授权',
    waiting: '准备中…',
    waitingOAuth: '🔄 正在启动授权流程…',
    urlGenerated: '📌 已生成授权链接，请在新窗口完成授权。',
    finishedWaiting: '⏳ 授权完成，正在准备服务…',
    serviceReady: '✅ 服务已就绪，即将跳转…',
    serviceTimeout: '⚠️ 服务启动超时，仍继续跳转…'
  },
  en: {
    title: 'Authorization Center',
    desc: 'Choose a provider, then click the button to generate the authorization link. The service will start and redirect automatically after authorization.',
    startBtn: 'Start authorization',
    waiting: 'Preparing…',
    waitingOAuth: '🔄 Starting authorization flow…',
    urlGenerated: '📌 Authorization link generated. Complete it in the new window.',
    finishedWaiting: '⏳ Authorization completed, preparing service…',
    serviceReady: '✅ Service ready, redirecting…',
    serviceTimeout: '⚠️ Service startup timeout, still redirecting…'
  }
};

const lang = isChinese ? 'zh' : 'en';

titleEl.textContent = texts[lang].title;
descEl.textContent = texts[lang].desc;
startBtn.textContent = texts[lang].startBtn;
statusEl.textContent = texts[lang].waiting;
providerLabel.textContent = lang === 'zh' ? '提供商' : 'Provider';
methodLabel.textContent = lang === 'zh' ? '方式' : 'Method';

const params = new URLSearchParams(window.location.search);
const gatewayToken = params.get('token');
const pathName = window.location.pathname;
const basePath = pathName.endsWith('/') ? pathName.slice(0, -1) : pathName;

;(async () => {
  try {
    const res = await fetch(`${basePath}/providers`);
    const j = await res.json();
    const providers = Array.isArray(j.providers) ? j.providers : [];
    providerSelect.innerHTML = '';
    for (const p of providers) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.name;
      providerSelect.appendChild(opt);
    }
    providerSelect.onchange = () => {
      const val = providerSelect.value;
      const methods = j.methods && j.methods[val];
      if (Array.isArray(methods) && methods.length > 0) {
        methodSelectWrap.style.display = 'block';
        methodSelect.innerHTML = '';
        for (const m of methods) {
          const op = document.createElement('option');
          op.value = m.id;
          op.textContent = m.name;
          methodSelect.appendChild(op);
        }
      } else {
        methodSelectWrap.style.display = 'none';
        methodSelect.innerHTML = '';
      }
    };
    providerSelect.onchange();
  } catch {}
})();

const lockPage = () => {
  document.body.classList.add('locked');
  startBtn.disabled = true;
};

const checkGateway = async () => {
  try {
    const res = await fetch('http://localhost:18789', { method: 'GET' });
    return res.ok;
  } catch {
    return false;
  }
};

const waitForGateway = (timeout = 15000, interval = 200) => {
  return new Promise((resolve) => {
    const start = Date.now();
    const check = async () => {
      if (await checkGateway()) return resolve(true);
      if (Date.now() - start > timeout) return resolve(false);
      setTimeout(check, interval);
    };
    check();
  });
};

startBtn.onclick = async () => {
  startBtn.disabled = true;
  statusEl.textContent = texts[lang].waitingOAuth;

  const payload = {
    provider: providerSelect.value || 'qwen-portal',
    method: methodSelect.value || undefined,
    setDefault: true,
  };
  await fetch(`${basePath}/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const timer = setInterval(async () => {
    const res = await fetch(`${basePath}/url`);
    const j = await res.json();

    if (j.url && !document.getElementById('authLink')) {
      window.open(j.url, '_blank');
      statusEl.textContent = texts[lang].urlGenerated;
      const a = document.createElement('a');
      a.id = 'authLink';
      a.href = j.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = lang === 'zh' ? '打开授权页面' : 'Open authorization page';
      document.querySelector('.container').appendChild(a);
    }

    // 已去除 Request id 相关逻辑

    if (j.finished) {
      clearInterval(timer);
      statusEl.textContent = texts[lang].finishedWaiting;

      lockPage();

      waitForGateway().then(ok => {
        statusEl.textContent = ok
          ? texts[lang].serviceReady
          : texts[lang].serviceTimeout;

        let target = `http://localhost:18789/`;
        if (gatewayToken) target += `?token=${encodeURIComponent(gatewayToken)}`;
        window.location.href = target;
      });
    }
  }, 1000);
};
