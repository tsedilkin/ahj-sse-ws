const DEFAULT_HTTP = 'http://localhost:3000';
const DEFAULT_WS = 'ws://localhost:3000';

function fromQuery(key) {
  try {
    return new URLSearchParams(window.location.search).get(key);
  } catch (e) {
    return null;
  }
}

export function getHttpHost() {
  return (
    fromQuery('host') ||
    window.localStorage.getItem('chatHttpHost') ||
    process.env.API_HTTP_HOST ||
    DEFAULT_HTTP
  );
}

export function getWsHost() {
  return (
    fromQuery('ws') ||
    window.localStorage.getItem('chatWsHost') ||
    process.env.API_WS_HOST ||
    DEFAULT_WS
  );
}
