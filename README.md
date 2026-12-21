1. Запуск

docker compose up --build -d
up створює і запускає всі сервіси з compose (db, backend, frontend);
--build перезбирає образи з твоїх Dockerfile. Без нього Docker візьме старі образи й не побачить змін у коді;
-d (detached) запускає у фоні, щоб термінал лишився вільним.

2. Чи все піднялося

docker compose ps

Показує список контейнерів і їхній стан. Добре, коли в колонці STATUS у всіх Up, а в db ще й (healthy). Якщо бачиш Exited або Restarting, значить, щось впало.

3. Чому впало

docker compose logs -f backend
logs показує вивід контейнера: console.log, помилки, стек;
-f (follow) показує логи наживо, вихід через Ctrl+C;
замість backend можна підставити db чи frontend, або нічого не писати, тоді побачиш логи всіх сервісів.

4. Перевірка в браузері чи curl

curl http://localhost:4000/api/health

Бекенд має відповісти (якщо зробиш простий роут /api/health, що повертає { ok: true }; це зручно для перевірки). Фронт відкривай на http://localhost:8080, ну або на той порт, який вказав у ports для frontend.

5. Зупинка

docker compose down      # зупинити і видалити контейнери, база лишається
docker compose down -v   # те саме + видалити volume, тобто стерти базу

Найчастіше спершу падає бекенд, бо не може підключитися до бази. Тоді у логах дивись на ECONNREFUSED (хост не db або база ще не готова) чи password authentication failed (не збігаються дані з .env).