# План: backend для звичок, відміток, серій і статистики

> Статус: готовий до реалізації; цей документ не змінює application code.

## 1. Мета

Реалізувати backend для звичок, відміток, серій і 7/30-денної статистики. Усі нові та мігровані routes мають використовувати `/api/v1`.

Підтверджені рішення:

- Розклад: `daysOfWeek: number[]`, значення `0..6` (`0` — неділя), без дублікатів і порожнього масиву.
- `[0,1,2,3,4,5,6]` означає щоденно.
- Зміни розкладу зберігаються як історія версій.
- Нова версія починає діяти з поточної календарної дати користувача; попередня закінчується вчора.
- Backend обчислює today за збереженим IANA timezone користувача; клієнт не передає довільний `effectiveFrom`.
- Відмітки зберігаються як календарні дати, а не UTC timestamps.
- Зміна timezone не переписує історичні дати відміток або розкладу.
- Вікно редагування відміток: сьогодні + 7 попередніх календарних днів (8 днів загалом).
- Вікно 30-денної статистики: сьогодні + попередні 29 днів.
- Знаменник completion rate — заплановані дні в періоді.
- Якщо запланованих днів немає, completion rate має бути `null`.
- Створення та видалення відмітки — окремі `POST` та `DELETE`.
- Архівні звички доступні для detail/statistics і приймання відміток.
- Auth routes мігрують на `/api/v1`; legacy policy узгодити окремо.

## 2. Спочатку перевірити поточний код

Перед змінами потрібно простежити end-to-end:

- Prisma schema, міграції та стан БД.
- Поточні auth cookie/routes/error behavior.
- `habits`, `check-ins`, `stats` placeholders і реальний стан implementation.
- Frontend API calls, router, proxy/Nginx і очікувані response shapes.
- Environment config і test setup.

Не припускати, що placeholder-файли повні. Зберегти працюючий auth behavior під час зміни prefix.

Цільові routes:

| Method | Route | Призначення |
| --- | --- | --- |
| POST | `/api/v1/auth/register` | Реєстрація |
| POST | `/api/v1/auth/login` | Вхід |
| GET | `/api/v1/auth/me` | Поточний користувач |
| POST | `/api/v1/auth/refresh` | Оновлення session |
| POST | `/api/v1/auth/logout` | Вихід |
| GET | `/api/v1/habits` | Активні звички |
| POST | `/api/v1/habits` | Створення |
| GET | `/api/v1/habits/:id` | Деталі |
| PATCH | `/api/v1/habits/:id` | Зміна |
| POST | `/api/v1/habits/:id/archive` | Архівування |
| POST | `/api/v1/habits/:id/unarchive` | Розархівування |
| POST | `/api/v1/habits/:habitId/check-ins` | Створення відмітки |
| DELETE | `/api/v1/habits/:habitId/check-ins/:date` | Видалення відмітки |
| GET | `/api/v1/habits/:habitId/check-ins` | Відмітки за range |
| GET | `/api/v1/habits/:habitId/stats?days=7\|30` | Статистика |

Для звичайних списків використовувати `page`/`limit`. Кожна mutation перевіряє auth і ownership.

## 3. Помилки та валідація

Центральний JSON format:

```json
{
  "error": {
    "code": "STABLE_ERROR_CODE",
    "message": "Human-readable message"
  }
}
```

Zod/DTO помилки -> 400; відсутній resource -> 404; чужий resource -> 403/404 за узгодженою privacy policy; conflict -> 409; unexpected -> 500.

Валідувати:

- Назву, іконку, колір і розклад.
- IANA timezone.
- `daysOfWeek`: масив непорожній, унікальний, цілі числа 0–6.
- Check-in date у форматі `YYYY-MM-DD`.
- Дата не у майбутньому і не старша за початок 8-денного вікна.
- Повторна відмітка не створює duplicate row.
- Поведінку для незапланованої дати узгодити перед implementation: зазвичай reject зі зрозумілим conflict/error.

## 4. Prisma/data model

Додати або розширити:

- `Habit`: id, userId, name, icon, color, archived, optional ordering, timestamps.
- `HabitScheduleVersion`: habitId, effectiveFrom calendar date, effectiveTo nullable calendar date, `daysOfWeek` integer array, timestamps.
- `CheckIn`: id, habitId, userId, `date` PostgreSQL `Date`/calendar date, timestamps.

Обов'язкові constraints:

- Habit належить одному User.
- Schedule versions не перетинаються в рамках Habit.
- Для поточної schedule chain є одна версія з `effectiveTo = null`.
- Unique `(habitId, date)` для CheckIn.
- Ownership/CASCADE policy задокументована й намірена.

Створення звички:

1. Створити Habit.
2. Створити schedule version з `effectiveFrom = today` користувача і `effectiveTo = null`.

Зміна розкладу:

1. Backend визначає today у timezone користувача.
2. Поточній schedule version виставляється `effectiveTo = yesterday`.
3. Створюється нова версія з `effectiveFrom = today`, `effectiveTo = null`.
4. Операція atomic.
5. `effectiveFrom` від клієнта не приймається.

Зміна timezone не переписує schedule/check-in calendar dates. Today та дозволені ranges обчислюються з новим timezone надалі.

## 5. Responsibilities

- DTO/routes parsing — routes/controllers.
- Authorization і transactions — services/repositories.
- Schedule lookup і streak/stat pure logic — testable функції без Express/DB.
- Express/DB concerns — поза pure date/streak функціями.

Repositories повинні підтримувати:

- Owner-scoped habit CRUD/archive/unarchive.
- Schedule history для date/range.
- Check-in create/find/remove/range.
- Atomic duplicate-safe create/remove.

Frontend ownership checks не є authorization.

## 6. Алгоритми дат і розкладу

Використовувати IANA timezone користувача та явний calendar-date type/string (`YYYY-MM-DD`). Server timezone не визначає today.

Для date/range:

1. Знайти schedule version effective на дату.
2. Перевірити weekday у розкладі.
3. Враховувати check-ins лише для effective запланованих дат.
4. Не перетворювати stored calendar dates у DST-derived timestamps.

Історичні check-in dates не змінюються при timezone або schedule changes.

## 7. Правила серій

Backend повертає current streak, longest streak і completion rate.

Current streak:

- У серії беруть участь лише заплановані дні.
- Незаплановані дні не break і не increase streak.
- Пропущений запланований день breaks streak після завершення дня.
- Якщо today запланований і не виконано: streak yesterday зберігається лише до кінця today, коли yesterday виконано; today все ще триває.
- Якщо today незапланований, streak продовжується від останнього релевантного запланованого дня.
- Виконаний запланований день збільшує streak.

При зміні розкладу попередня версія діє до yesterday включно, нова — з today. Longest streak рахується за effective schedule history, а не поточний schedule для всієї history.

## 8. 7/30-денної статистики

- 7 днів: today + попередні 6 календарних днів.
- 30 днів: today + попередні 29 календарних днів.
- 8-дневне вікно check-in окреме від 7-денної statistics period.
- Для кожної дати знайти effective schedule і scheduled weekday.
- Completion rate = виконані заплановані дні / усі заплановані дні * 100.
- Незаплановані дні не входять у numerator/denominator.
- Якщо scheduled днів у period немає, повернути `null`.
- Архівні звички мають залишатися доступними для statistics.

## 9. Auth migration та API

Мігрувати auth routes на `/api/v1/auth/*`, узгодивши frontend/proxy/Nginx.

Для rollout:

- Canonical routes мають бути під `/api/v1`.
- Після auth migration помилки мають відповідати target shape.
- Не підтримувати непідконтрольний паралельний contract без explicit policy.
- Temporary legacy compatibility, якщо потрібно, має бути явною та винести план removal.

Існуючий frontend auth plan має бути узгоджений із новим prefix; поточне припущення legacy `/auth` не є канонічним для нового implementation.

## 10. Тести

Vitest unit tests:

- Щоденна звичка.
- Обрані weekdays.
- Пропуск незапланованого дня.
- Пропущений запланований день.
- Today incomplete/grace behavior.
- Зміна schedule effective today.
- Midnight/timezone transitions.
- DST і timezone date boundaries.
- Month/year boundaries.
- 30-денноний denominator і `null` для нульових scheduled днів.

Authorization test:

- Користувач не може змінювати/мутувати чужу звичку/check-in відповідно до privacy contract.

Integration/API tests:

- Create/update/archive/unarchive habit.
- Schedule validation і atomic schedule change.
- Create/delete check-in і duplicate behavior.
- Межі 8-денного вікна.
- Future/too-old rejection.
- 7/30 statistics.
- Auth prefix і cookie behavior.
- Ownership checks.

Frontend tests optional.

## 11. Послідовність реалізації

1. Підтвердити/оновити Prisma schema і міграцію.
2. Centralize `/api/v1` routing, auth mount, timezone/date helpers, errors і DTO validation.
3. Реалізувати owner-scoped habit CRUD/archive/unarchive.
4. Atomic schedule history create/change.
5. Check-in create/delete/range і calendar/window validation.
6. Pure scheduled-date, streak і completion calculations.
7. Stats endpoints.
8. Unit/integration tests.
9. Swagger JSDoc/annotations.
10. Оновити frontend API paths/contracts і legacy auth policy.
11. Оновити README/env/seed/Swagger.

## 12. Rollout і documentation

- Міграція має зберігати існуючі дані або містити explicit backfill strategy.
- Seed: 4 users, shared test password `123456789`, demo habits/history.
- Документувати timezone/schedule/check-in semantics і `/api/v1` routes.
- Документувати temporary legacy-route policy, якщо є.
- Запустити build, tests, lint і API checks.
- Не оголошувати feature complete до перевірки auth migration, ownership, date/window, streak і statistics.
