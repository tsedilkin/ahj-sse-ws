# Чат на WebSocket (AHJ)

![CI](https://github.com/tsedilkin/ahj-sse-ws/actions/workflows/web.yml/badge.svg)

**GitHub Pages:** https://tsedilkin.github.io/ahj-sse-ws/

## Что реализовано

Обязательная задача из ДЗ «8. EventSource, Websockets» (ветка AHJ-50):

- Регистрация никнейма через `POST /new-user`
- Сообщение об ошибке, если никнейм занят
- Чат по WebSocket: список пользователей, отправка и отображение сообщений
- Свои сообщения справа с подписью `You`, чужие — слева
- При выходе пользователь удаляется из списка (сообщение `type: exit`)
- Сборка Webpack + деплой frontend на GitHub Pages через GitHub Actions

Задача со звёздочкой (Cloud Dashboard / SSE) не реализована.

## Структура

```
chat/frontend  — клиент (Webpack)
chat/backend   — сервер Express + WebSocket (из шаблона Нетологии)
```

## Запуск backend

```bash
cd chat/backend
npm install
npm start
# http://localhost:3000  (WebSocket на том же порту)
```

Серверная часть по ТЗ может быть выложена на [Render](https://render.com/). Если Render недоступен из РФ, этот шаг можно пропустить.

## Запуск frontend

```bash
cd chat/frontend
npm install
npm start
# http://localhost:8080
```

По умолчанию клиент ходит на `http://localhost:3000` и `ws://localhost:3000`.

Чтобы указать другой хост (например, после деплоя backend):

- query-параметры: `?host=https://YOUR_HOST&ws=wss://YOUR_HOST`
- или `localStorage`: ключи `chatHttpHost` / `chatWsHost`
- или переменные окружения при сборке: `API_HTTP_HOST`, `API_WS_HOST`

Пример для Pages с локальным сервером:

`https://tsedilkin.github.io/ahj-sse-ws/?host=http://localhost:3000&ws=ws://localhost:3000`

```bash
cd chat/frontend
npm run build
```
