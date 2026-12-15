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

## Важно про GitHub Pages

Frontend на Pages — это только статика. Backend (Express + WebSocket) на Pages **не работает**.

Без запущенного/задеплоенного сервера после ввода никнейма запрос `POST /new-user` уйдёт на недоступный адрес (по умолчанию `localhost:3000`) и чат не откроется. На Pages клиент сразу подскажет, что нужен backend, и даст поле для URL сервера.

## Запуск backend

```bash
cd chat/backend
npm install
npm start
# http://localhost:3000  (WebSocket на том же порту)
```

### Деплой backend на Render (по ТЗ)

Если Render недоступен из РФ, этот шаг можно пропустить и работать только локально.

1. Создайте Web Service на [Render](https://render.com/) из этого репозитория.
2. Root Directory: `chat/backend`
3. Build Command: `npm install`
4. Start Command: `npm start`
5. После деплоя скопируйте URL вида `https://YOUR-SERVICE.onrender.com`

Подключите клиент к backend одним из способов:

- в модалке ввода никнейма — поле «Адрес сервера»
- query-параметры: `?host=https://YOUR-SERVICE.onrender.com&ws=wss://YOUR-SERVICE.onrender.com`
- `localStorage`: ключи `chatHttpHost` / `chatWsHost`
- при сборке frontend: `API_HTTP_HOST`, `API_WS_HOST`

Пример для Pages с Render:

`https://tsedilkin.github.io/ahj-sse-ws/?host=https://YOUR-SERVICE.onrender.com&ws=wss://YOUR-SERVICE.onrender.com`

## Запуск frontend

```bash
cd chat/frontend
npm install
npm start
# http://localhost:8080
```

По умолчанию клиент ходит на `http://localhost:3000` и `ws://localhost:3000` — этого достаточно для локальной разработки (`npm start` + backend на :3000).

Пример для Pages с локальным сервером (браузер на том же компьютере):

`https://tsedilkin.github.io/ahj-sse-ws/?host=http://localhost:3000&ws=ws://localhost:3000`

```bash
cd chat/frontend
npm run build
```
