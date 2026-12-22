### Как запускать?

1. Установите Node.js 22.12 или новее, Yarn и Docker с Docker Compose. Запустите Docker.
2. При первом запуске выполните `yarn install`. Если в корне нет `.env`, скопируйте его из `.env.sample`. Для локального запуска в `DATABASE_URL` укажите хост `localhost` вместо `postgres`.
3. Из корня проекта выполните `yarn dev`. Команда запустит PostgreSQL, дождётся готовности базы и запустит клиент и API.

Для отдельного запуска используйте `yarn dev:client` (только клиент без Docker) или `yarn dev:server` (API с PostgreSQL).

После Ctrl+C база продолжает работать в фоне.

| Команда | Действие |
| --- | --- |
| `yarn db:start` | Запустить PostgreSQL и дождаться готовности |
| `yarn db:stop` | Остановить PostgreSQL с сохранением данных |
| `yarn db:status` | Проверить состояние контейнера |
| `yarn db:logs` | Следить за логами PostgreSQL до Ctrl+C |


### Как добавить зависимости?
В этом проекте используется `monorepo` на основе [`lerna`](https://github.com/lerna/lerna)

Чтобы добавить зависимость для клиента 
```yarn lerna add {your_dep} --scope client```

Для сервера
```yarn lerna add {your_dep} --scope server```

И для клиента и для сервера
```yarn lerna add {your_dep}```


Если вы хотите добавить dev зависимость, проделайте то же самое, но с флагом `dev`
```yarn lerna add {your_dep} --dev --scope server```


### Тесты

Для клиента используется [`react-testing-library`](https://testing-library.com/docs/react-testing-library/intro/)

```yarn test```

### Линтинг

```yarn lint```

### Форматирование

```yarn format```

### Production build

```yarn build```

И чтобы посмотреть что получилось


`yarn preview --scope client`
`yarn preview --scope server`

## Хуки
В проекте используются [husky](https://typicode.github.io/husky/) и [lint-staged](https://github.com/lint-staged/lint-staged): перед коммитом Biome проверяет staged-файлы и сам правит то, что может.
Если очень-очень нужно пропустить проверки, используйте `--no-verify` (но не злоупотребляйте :)

## Ой, ничего не работает :(

Откройте issue, я приду :)

## Автодеплой статики на vercel
Зарегистрируйте аккаунт на [vercel](https://vercel.com/)
Следуйте [инструкции](https://vitejs.dev/guide/static-deploy.html#vercel-for-git)
В качестве `root directory` укажите `packages/client`

Все ваши PR будут автоматически деплоиться на vercel. URL вам предоставит деплоящий бот

## Production окружение в докере
Перед первым запуском выполните `node init.js`


`docker compose up` - запустит три сервиса
1. nginx, раздающий клиентскую статику (client)
2. node, ваш сервер (server)
3. postgres, вашу базу данных (postgres)

Если вам понадобится только один сервис, просто уточните какой в команде
`docker compose up {sevice_name}`, например `docker compose up server`

## API реакций эмодзи

Базовый путь: `/api/forum`

`{target}` — `topics` или `comments`, `:id` — ID топика или комментария.

| Метод | Путь | Ответ |
| --- | --- | --- |
| POST | `/{target}/:id/reactions` | 201 — объект реакции |
| GET | `/{target}/:id/reactions` | 200 — список реакций |
| DELETE | `/{target}/:id/reactions/:code` | 200 — `{"deleted": true}` |

Код эмодзи — `EmojiClickData.unified` из `emoji-picker-react`.

Пример тела POST-запроса:

```json
{ "code": "1f44d" }
```

Пример ответа GET-запроса:

```json
[
  { "code": "1f44d", "count": 2, "reactedByMe": true }
]
```

- `count` — количество реакций с данным кодом.
- `reactedByMe` — наличие реакции у текущего пользователя.

Повторное добавление той же реакции возвращает `409 Conflict`:

```json
{ "reason": "Реакция уже существует" }
```

Ошибки: `400` — невалидные данные, `403` — нет авторизации,
`404` — сущность или реакция не найдена, `500` — ошибка сервера.

Удалять можно только собственные реакции.
Авторизация временно использует заглушку с ID пользователя `123`.

## Перенос данных из старой версии (./tmp/pgdata)

Если вы раньше запускали проект, ваша база лежала в папке `./tmp/pgdata`.
Теперь данные хранятся в именованном Docker-томе `pgdata`, и при первом
запуске будет создана пустая база. Старые данные при этом не удаляются —
их можно перенести.

### Способ 1: через дамп 

Поднимите PostgreSQL на старой папке и снимите дамп:

   docker run --rm \
     -v "\$(pwd)/tmp/pgdata:/var/lib/postgresql/data" \
     -v "$(pwd)/tmp:/backup" \
     postgres:14 \
     bash -c "pg_dump -U postgres -d postgres -f /backup/db_backup.sql"

    Запускаем проект с новым томом:
     docker compose up -d postgres

    Вставляем дамп:
    docker exec -i prakticum-postgres \
     psql -U postgres -d postgres < tmp/db_backup.sql


### Способ 2: копирование файла (Версии postgres должны совпадать)

    docker volume create great-game_pgdata
    docker run --rm \
    -v "$(pwd)/tmp/pgdata:/from" \
    -v great-game_pgdata:/to \
    alpine sh -c "cp -a /from/. /to/"
    docker compose up -d
