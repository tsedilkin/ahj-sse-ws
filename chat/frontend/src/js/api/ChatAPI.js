import Entity from './Entity';
import createRequest from './createRequest';
import { getHttpHost, getWsHost } from '../config';

export default class ChatAPI extends Entity {
  constructor() {
    super();
    this.httpHost = getHttpHost();
    this.wsHost = getWsHost();
    this.ws = null;
  }

  create(name) {
    return createRequest({
      url: `${this.httpHost}/new-user`,
      method: 'POST',
      data: { name },
    });
  }

  connect(onMessage, onOpen, onClose) {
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
