import Entity from './Entity';
import createRequest from './createRequest';
import { getHttpHost, getWsHost, setHosts, httpToWs } from '../config';

export default class ChatAPI extends Entity {
  constructor() {
    super();
    this.httpHost = getHttpHost();
    this.wsHost = getWsHost();
    this.ws = null;
  }

  /** Обновить адреса API/WS (например, после ввода в модалке). */
  configure(httpHost, wsHost) {
    const http = String(httpHost || '').trim().replace(/\/$/, '');
    const ws = String(wsHost || httpToWs(http)).trim().replace(/\/$/, '');
    setHosts(http, ws);
    // Значение из UI важнее query/localStorage для текущей сессии
    this.httpHost = http;
    this.wsHost = ws;
  }

  create(name) {
    return createRequest({
      url: `${this.httpHost}/new-user`,
      method: 'POST',
      data: { name },
    });
  }

  connect(onMessage, onOpen, onClose, onError) {
    this.ws = new WebSocket(this.wsHost);

    this.ws.addEventListener('open', () => {
      if (typeof onOpen === 'function') {
        onOpen();
      }
    });

    this.ws.addEventListener('message', (event) => {
      let data = event.data;
      try {
        data = JSON.parse(event.data);
      } catch (e) {
        // оставляем как есть
      }
      if (typeof onMessage === 'function') {
        onMessage(data);
      }
    });

    this.ws.addEventListener('close', () => {
      if (typeof onClose === 'function') {
        onClose();
      }
    });

    this.ws.addEventListener('error', (event) => {
      if (typeof onError === 'function') {
        onError(event);
      }
    });

    return this.ws;
  }

  send(payload) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return;
    }
    this.ws.send(JSON.stringify(payload));
  }

  exit(user) {
    this.send({ type: 'exit', user });
  }
}
