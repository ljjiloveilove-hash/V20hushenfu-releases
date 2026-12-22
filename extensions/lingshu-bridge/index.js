// LingShu Bridge for TauriTavern (pure frontend third-party extension)
// Dynamically loads <lingshu_backend>/bridge.js once TauriTavern / SillyTavern context is ready.

const EXT_ID = 'lingshu-bridge';
const BACKEND_URL_KEY = 'lingshu_backend_url';
const TOKEN_KEY = 'lingshu_access_token';
const DEFAULT_BACKEND_URL = 'http://127.0.0.1:8787';
const SCRIPT_TAG_ID = 'lingshu-bridge-loader-script';

let bridgeLoaded = false;
let lastStatus = 'idle'; // 'idle' | 'checking' | 'connected' | 'unreachable' | 'error'
let lastError = '';

function normalizeBackendUrl(raw) {
  const text = String(raw || '').trim();
  if (!text) return '';
  try {
    const u = new URL(text);
    if (!['http:', 'https:'].includes(u.protocol)) return '';
    const cleanPath = u.pathname.replace(/\/+$/, '').replace(/\/v1$/i, '');
    return u.origin + cleanPath;
  } catch {
    return '';
  }
}

function getBackendUrl() {
  try {
    const saved = normalizeBackendUrl(localStorage.getItem(BACKEND_URL_KEY));
    if (saved) return saved;
  } catch {}
  return DEFAULT_BACKEND_URL;
}

function setBackendUrl(raw) {
  const norm = normalizeBackendUrl(raw) || DEFAULT_BACKEND_URL;
  try {
    localStorage.setItem(BACKEND_URL_KEY, norm);
  } catch {}
  return norm;
}

function getAccessToken() {
  try {
    return String(localStorage.getItem(TOKEN_KEY) || '').trim();
  } catch {
    return '';
  }
}

function setAccessToken(raw) {
  const token = String(raw || '').trim();
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {}
  return token;
}

function getContextSafe() {
  try {
    return (typeof SillyTavern !== 'undefined' && SillyTavern.getContext?.()) || null;
  } catch {
    return null;
  }
}

async function waitForHostAndContext() {
  try {
    await (window.__TAURITAVERN__?.ready ?? window.__TAURITAVERN_MAIN_READY__);
  } catch {}

  for (let i = 0; i < 60; i++) {
    if (getContextSafe()?.eventSource) return;
    await new Promise((r) => setTimeout(r, 200));
  }
}

async function probeBackend(baseUrl) {
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 2000) : null;
  const token = getAccessToken();
  try {
    const res = await fetch(`${baseUrl}/api/ui_prefs/style?t=${Date.now()}`, {
      cache: 'no-store',
      ...(token ? { headers: { 'X-Lingshu-Token': token } } : {}),
      ...(ctrl ? { signal: ctrl.signal } : {}),
    });
    if (res.status === 401) return { ok: true, authRequired: true };
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
    const data = await res.json().catch(() => null);
    if (data && (data.style === 'original' || data.style === 'mechanical')) {
      return { ok: true, style: data.style };
    }
    return { ok: true };
  } catch (err) {
    let msg = err?.name === 'AbortError' ? '连接超时' : (err?.message || '无法连接');
    if (!isLoopbackUrl(baseUrl) && baseUrl.startsWith('http://')) {
      msg += '；安卓正式版 TT 限制非本机明文 HTTP，本机请用 http://127.0.0.1:8787，跨设备请改用 https:// 反代';
    }
    return { ok: false, error: msg };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function injectBridgeScript(baseUrl) {
  return new Promise((resolve, reject) => {
    const old = document.getElementById(SCRIPT_TAG_ID);
    if (old) old.remove();

    const script = document.createElement('script');
    script.id = SCRIPT_TAG_ID;
    script.src = `${baseUrl}/bridge.js?t=${Date.now()}`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`加载 ${baseUrl}/bridge.js 失败`));
    document.head.appendChild(script);
  });
}

function isLoopbackUrl(raw) {
  try {
    const u = new URL(raw);
    return ['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname);
  } catch {
    return false;
  }
}

async function discoverLocalBackend(excludeBase) {
  for (const port of [8787, 8788, 8789, 8790, 8791, 8792, 8793, 8794, 8795]) {
    const candidate = `http://127.0.0.1:${port}`;
    if (candidate === excludeBase) continue;
    const probe = await probeBackend(candidate);
    if (probe.ok) return { url: candidate, probe };
  }
  return null;
}

function updatePanelUI() {
  const statusEl = document.getElementById(`${EXT_ID}-status`);
  const gwEl = document.getElementById(`${EXT_ID}-gateway`);
  const baseUrl = getBackendUrl();

  if (gwEl) gwEl.textContent = `${baseUrl}/v1`;
  if (!statusEl) return;

  const map = {
    idle: '等待检查',
    checking: '正在探测 LingShu 后端…',
    connected: '已连接并加载 bridge.js',
    restart_needed: '后端地址已保存，请刷新页面生效',
    unreachable: `未检测到后端（${lastError || '请确认 LingShu 已启动'}）`,
    error: `加载失败（${lastError}）`,
  };
  statusEl.textContent = map[lastStatus] || lastStatus;
  statusEl.dataset.state = lastStatus;
}

async function connectAndLoad({ force = false } = {}) {
  if (bridgeLoaded && !force) return;
  let baseUrl = getBackendUrl();
  lastStatus = 'checking';
  lastError = '';
  updatePanelUI();

  let probe = await probeBackend(baseUrl);
  if (!probe.ok && isLoopbackUrl(baseUrl)) {
    const found = await discoverLocalBackend(baseUrl);
    if (found) {
      baseUrl = setBackendUrl(found.url);
      probe = found.probe;
      const input = document.getElementById(`${EXT_ID}-url-input`);
      if (input) input.value = baseUrl;
    }
  }
  if (!probe.ok) {
    lastStatus = 'unreachable';
    lastError = probe.error;
    updatePanelUI();
    return;
  }

  try {
    await injectBridgeScript(baseUrl);
    bridgeLoaded = true;
    lastStatus = 'connected';
    lastError = '';
    console.info(`[${EXT_ID}] 已从 ${baseUrl}/bridge.js 加载 LingShu 桥接`);
  } catch (err) {
    lastStatus = 'error';
    lastError = err?.message || String(err);
    console.warn(`[${EXT_ID}]`, err);
  }
  updatePanelUI();
}

function mountSettingsPanel() {
  const container = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
  if (!container || document.getElementById(`${EXT_ID}-panel`)) return;

  const baseUrl = getBackendUrl();
  const savedToken = getAccessToken();
  const wrapper = document.createElement('div');
  wrapper.id = `${EXT_ID}-panel`;
  wrapper.className = 'inline-drawer';
  wrapper.innerHTML = `
    <div class="inline-drawer-toggle inline-drawer-header">
      <b>LingShu Bridge (灵枢桥接)</b>
      <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
    </div>
    <div class="inline-drawer-content" style="display:flex;flex-direction:column;gap:8px;padding:6px 0;">
      <div style="font-size:12px;opacity:0.9;">
        状态：<span id="${EXT_ID}-status" data-state="${lastStatus}">等待检查</span>
      </div>
      <label style="font-size:12px;display:flex;flex-direction:column;gap:4px;">
        <span>LingShu 后端地址（不含 /v1）</span>
        <input id="${EXT_ID}-url-input" type="text" class="text_pole" value="${baseUrl.replace(/"/g, '&quot;')}" placeholder="${DEFAULT_BACKEND_URL}" />
      </label>
      <label style="font-size:12px;display:flex;flex-direction:column;gap:4px;">
        <span>访问口令（可选，跨设备反代时填写）</span>
        <input id="${EXT_ID}-token-input" type="password" class="text_pole" value="${savedToken.replace(/"/g, '&quot;')}" placeholder="本机连接可留空" autocomplete="off" />
      </label>
      <div style="font-size:12px;opacity:0.85;">
        API 网关地址：<code id="${EXT_ID}-gateway">${baseUrl}/v1</code>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button id="${EXT_ID}-reconnect" class="menu_button" type="button">保存并重连</button>
        <button id="${EXT_ID}-copy-gw" class="menu_button" type="button">复制网关地址</button>
      </div>
    </div>
  `;

  container.appendChild(wrapper);

  const input = document.getElementById(`${EXT_ID}-url-input`);
  const tokenInput = document.getElementById(`${EXT_ID}-token-input`);
  document.getElementById(`${EXT_ID}-reconnect`)?.addEventListener('click', () => {
    const saved = setBackendUrl(input?.value || DEFAULT_BACKEND_URL);
    if (input) input.value = saved;
    if (tokenInput) setAccessToken(tokenInput.value);
    if (window.__lingshuBridgeActive === true) {
      lastStatus = 'restart_needed';
      lastError = '';
      updatePanelUI();
      if (typeof toastr !== 'undefined') toastr.info('后端地址已保存，请刷新页面生效');
      return;
    }
    bridgeLoaded = false;
    void connectAndLoad({ force: true });
  });

  document.getElementById(`${EXT_ID}-copy-gw`)?.addEventListener('click', async () => {
    const gw = `${getBackendUrl()}/v1`;
    try {
      await navigator.clipboard.writeText(gw);
      if (typeof toastr !== 'undefined') toastr.success(`已复制：${gw}`);
    } catch {
      prompt('请复制 LingShu 网关地址：', gw);
    }
  });

  updatePanelUI();
}

(async function init() {
  await waitForHostAndContext();
  mountSettingsPanel();
  await connectAndLoad();
})();
