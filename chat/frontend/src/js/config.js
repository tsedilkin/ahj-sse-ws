const DEFAULT_HTTP = 'http://localhost:3000';
const DEFAULT_WS = 'ws://localhost:3000';

const STORAGE_HTTP = 'chatHttpHost';
const STORAGE_WS = 'chatWsHost';

function fromQuery(key) {
  try {
    return new URLSearchParams(window.location.search).get(key);
  } catch (e) {
    return null;
  }
}

/** http(s)://… → ws(s)://… */
export function httpToWs(httpUrl) {
  return String(httpUrl).replace(/^http/i, 'ws');
}

export function getHttpHost() {
  return (
    fromQuery('host') ||
    window.localStorage.getItem(STORAGE_HTTP) ||
    process.env.API_HTTP_HOST ||
    DEFAULT_HTTP
  );
}

export function getWsHost() {
  return (
    fromQuery('ws') ||
    window.localStorage.getItem(STORAGE_WS) ||
    process.env.API_WS_HOST ||
    DEFAULT_WS
  );
}

/** Сохраняет HTTP/WS в localStorage (перекрывает дефолт localhost). */
export function setHosts(httpHost, wsHost) {
  const http = String(httpHost || '').trim().replace(/\/$/, '');
  if (!http) {
    return;
  }
  const ws = String(wsHost || httpToWs(http)).trim().replace(/\/$/, '');
  window.localStorage.setItem(STORAGE_HTTP, http);
  window.localStorage.setItem(STORAGE_WS, ws);
}

/**
 * Страница не на localhost, а API всё ещё указывает на localhost —
 * типичный случай GitHub Pages без задеплоенного backend.
 */
export function isLikelyUnreachableLocalBackend() {
  const pageHost = window.location.hostname;
  const isLocalPage =
    pageHost === 'localhost' ||
    pageHost === '127.0.0.1' ||
    pageHost === '[::1]';
  if (isLocalPage) {
    return false;
  }

  try {
    const apiHost = new URL(getHttpHost()).hostname;
    return apiHost === 'localhost' || apiHost === '127.0.0.1';
  } catch (e) {
    return false;
  }
}

export function backendHelpMessage(httpHost) {
  const host = httpHost || getHttpHost();
  return [
    `Не удалось связаться с сервером (${host}).`,
    'Нужен запущенный backend (локально или на Render).',
    'Укажите адрес в поле ниже или откройте страницу с параметрами:',
    '?host=https://YOUR_HOST&ws=wss://YOUR_HOST',
  ].join(' ');
}
