import ChatAPI from './api/ChatAPI';
import {
  getHttpHost,
  httpToWs,
  isLikelyUnreachableLocalBackend,
  backendHelpMessage,
} from './config';

export default class Chat {
  constructor(container) {
    this.container = container;
    this.api = new ChatAPI();
    this.websocket = null;
    this.user = null;
    this.modal = null;
    this.nicknameInput = null;
    this.serverInput = null;
    this.hint = null;
    this.messagesContainer = null;
    this.messageInput = null;
    this.userList = null;
  }

  init() {
    this.bindToDOM();
    this.registerEvents();
    this.showModal();
  }

  bindToDOM() {
    this.container.innerHTML = `
      <div class="modal__form" data-id="modal">
        <div class="modal__background"></div>
        <div class="modal__content">
          <div class="modal__header">Выберите псевдоним</div>
          <div class="modal__body">
            <form class="form" data-id="nickname-form">
              <div class="form__group">
                <label class="form__label" for="nickname">Никнейм</label>
                <input
                  id="nickname"
                  class="form__input"
                  name="nickname"
                  type="text"
                  autocomplete="off"
                  required
                />
              </div>
              <div class="form__group">
                <label class="form__label" for="server-host">Адрес сервера (HTTP)</label>
                <input
                  id="server-host"
                  class="form__input"
                  name="server"
                  type="url"
                  placeholder="http://localhost:3000 или https://….onrender.com"
                  autocomplete="off"
                />
                <div class="form__help" data-id="server-help">
                  WebSocket подставится автоматически (ws/wss).
                  Можно также открыть страницу с
                  <code>?host=…&amp;ws=…</code>
                </div>
              </div>
              <div class="form__hint hidden" data-id="hint"></div>
            </form>
          </div>
          <div class="modal__footer">
            <button type="button" class="modal__ok" data-id="modal-ok">Продолжить</button>
          </div>
        </div>
      </div>

      <div class="container hidden" data-id="chat">
        <h1 class="chat__header">Чат</h1>
        <div class="chat__container">
          <div class="chat__area">
            <div class="chat__messages-container" data-id="messages"></div>
            <div class="chat__messages-input">
              <form class="form" data-id="message-form">
                <div class="form__group">
                  <input
                    class="form__input"
                    type="text"
                    name="message"
                    placeholder="Введите сообщение"
                    autocomplete="off"
                    data-id="message-input"
                  />
                </div>
              </form>
            </div>
          </div>
          <div class="chat__userlist" data-id="userlist"></div>
        </div>
      </div>
    `;

    this.modal = this.container.querySelector('[data-id="modal"]');
    this.nicknameInput = this.container.querySelector('#nickname');
    this.serverInput = this.container.querySelector('#server-host');
    this.hint = this.container.querySelector('[data-id="hint"]');
    this.chatEl = this.container.querySelector('[data-id="chat"]');
    this.messagesContainer = this.container.querySelector('[data-id="messages"]');
    this.messageInput = this.container.querySelector('[data-id="message-input"]');
    this.userList = this.container.querySelector('[data-id="userlist"]');
    this.nicknameForm = this.container.querySelector('[data-id="nickname-form"]');
    this.messageForm = this.container.querySelector('[data-id="message-form"]');
    this.modalOk = this.container.querySelector('[data-id="modal-ok"]');
  }

  registerEvents() {
    this.modalOk.addEventListener('click', () => this.onEnterChatHandler());
    this.nicknameForm.addEventListener('submit', (event) => {
      event.preventDefault();
      this.onEnterChatHandler();
    });
    this.messageForm.addEventListener('submit', (event) => {
      event.preventDefault();
      this.sendMessage();
    });

    window.addEventListener('beforeunload', () => {
      if (this.user) {
        this.api.exit(this.user);
      }
    });
  }

  showModal() {
    this.modal.classList.add('active');
    this.hint.classList.add('hidden');
    this.hint.textContent = '';
    this.nicknameInput.value = '';
    this.serverInput.value = getHttpHost();

    if (isLikelyUnreachableLocalBackend()) {
      this.showHint(
        'Сейчас страница открыта не с localhost, а сервер по умолчанию — localhost:3000. '
          + 'Укажите URL задеплоенного backend (например Render) или запустите сервер локально '
          + 'и пропишите его адрес. Параметры: ?host=https://YOUR_HOST&ws=wss://YOUR_HOST'
      );
    }

    this.nicknameInput.focus();
  }

  hideModal() {
    this.modal.classList.remove('active');
  }

  showHint(text) {
    this.hint.textContent = text;
    this.hint.classList.remove('hidden');
  }

  applyServerFromInput() {
    const http = this.serverInput.value.trim().replace(/\/$/, '');
    if (!http) {
      return false;
    }
    this.api.configure(http, httpToWs(http));
    return true;
  }

  async onEnterChatHandler() {
    const name = this.nicknameInput.value.trim();
    if (!name) {
      this.showHint('Введите никнейм');
      return;
    }

    if (!this.applyServerFromInput()) {
      this.showHint('Укажите адрес сервера (например http://localhost:3000)');
      return;
    }

    this.modalOk.disabled = true;
    this.hint.classList.add('hidden');

    try {
      const result = await this.api.create(name);
      if (!result || result.status !== 'ok' || !result.user) {
        this.showHint((result && result.message) || 'Не удалось зарегистрироваться');
        return;
      }

      this.user = result.user;
      this.hideModal();
      this.chatEl.classList.remove('hidden');
      this.subscribeOnEvents();
      this.messageInput.focus();
    } catch (error) {
      if (error && error.isNetworkError) {
        this.showHint(backendHelpMessage(this.api.httpHost));
      } else {
        this.showHint(
          (error && error.message) || 'Этот никнейм уже занят'
        );
      }
    } finally {
      this.modalOk.disabled = false;
    }
  }

  subscribeOnEvents() {
    this.websocket = this.api.connect(
      (data) => {
        if (Array.isArray(data)) {
          this.renderUserList(data);
          return;
        }

        if (data && data.type === 'send') {
          this.renderMessage(data);
        }
      },
      undefined,
      undefined,
      () => {
        this.showModal();
        this.showHint(
          `Не удалось открыть WebSocket (${this.api.wsHost}). `
            + 'Проверьте адрес сервера (ws/wss) или откройте страницу с ?host=…&ws=…'
        );
      }
    );
  }

  renderUserList(users) {
    this.userList.innerHTML = '';
    users.forEach((user) => {
      const el = document.createElement('div');
      el.className = 'chat__user';
      el.textContent = user.name;
      this.userList.appendChild(el);
    });
  }

  sendMessage() {
    const message = this.messageInput.value.trim();
    if (!message || !this.user) {
      return;
    }

    this.api.send({
      type: 'send',
      message,
      user: this.user,
    });

    this.messageInput.value = '';
  }

  renderMessage(payload) {
    const { message, user } = payload;
    const isOwn = this.user && user && user.id === this.user.id;

    const wrapper = document.createElement('div');
    wrapper.className = isOwn
      ? 'message__container message__container-yourself'
      : 'message__container message__container-interlocutor';

    const header = document.createElement('div');
    header.className = 'message__header';
    header.textContent = isOwn ? 'You' : user.name;

    const body = document.createElement('div');
    body.className = 'message__body';
    body.textContent = message;

    wrapper.appendChild(header);
    wrapper.appendChild(body);
    this.messagesContainer.appendChild(wrapper);
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }
}
