# Dota 2 Roster & MMR — Web, Flutter и Android (Java)

Учебный проект по веб-разработке, облачным базам данных и мобильной разработке. Все части объединены в одном репозитории и сделаны на тему состава и рейтинга игроков в **Dota 2**: веб-терминал ростера с двумя БД и ролями, Flutter Web-приложение с авторизацией и нативный Android-трекер MMR на Java.

- **Основной сайт:** https://pavelshanigin.github.io/pavelshanygin/
- **Flutter Web (авторизация Google / GitHub):** https://pavelshanigin.github.io/pavelshanygin/flutter/
- **Android-проект (Java):** папка [`android_java/`](./android_java/)

---

## Что мы сделали в проекте

1. **Сделали веб-приложение в браузере** — HTML-страницы, стили на CSS и логика на JavaScript без собственного бэкенд-сервера.
2. **Прикрутили авторизацию (Google и GitHub)** — пользователь может войти в аккаунт через Firebase Auth и увидеть свой профиль и роль.
3. **Реализовали роли (`RBAC`)** — первый вошедший получает роль `admin`, остальные — `viewer`. Удалять записи по логике приложения может только `admin`.
4. **Подключили две базы данных** — **Supabase** (таблица `players` на PostgreSQL) и **Firebase Realtime Database** (ветка с игроками).
5. **Сделали режим реального времени (`Realtime`)** — при добавлении или удалении записи список обновляется без перезагрузки страницы.
6. **Оформили интерфейс** — тёмная тема в тёплых красно-терракотовых тонах, карточка-хаб с выезжающей боковой панелью, фильтрацией по тексту и сортировкой (в том числе по рангам Dota 2).
7. **Добавили приложение на Flutter (Web)** — отдельный клиент на Dart/Flutter с авторизацией через Firebase (Google и GitHub). Главная страница и Flutter-версия связаны между собой кнопками перехода.
8. **Настроили автоматический деплой (`GitHub Actions`)** — при каждом коммите в `main` workflow сам собирает `flutter build web`, объединяет сборку с основным сайтом и публикует всё вместе на GitHub Pages в ветку `gh-pages`.
9. **Сделали простое Android-приложение на Java (`Dota 2 MMR Tracker`)** — мобильный трекер рейтинга и рангов: ввод ника и текущего MMR, кнопки `+25 Победа` / `-25 Поражение`, автоматический расчёт медали от Рекрута 1 до Титана, подсчёт винрейта и локальное сохранение данных в `SharedPreferences`.

---

## В чём отличие Supabase и Firebase

- **Supabase** — база на основе **PostgreSQL** (таблицы, строки и колонки). Похожа на классическую реляционную БД, где права настраиваются через политики безопасности (`RLS`).
- **Firebase Realtime Database** — облачная база в виде **JSON-дерева** с узлами и ключами. Удобна для мгновенной синхронизации данных между открытыми окнами.

---

## Как работает сборка и деплой

В репозитории настроен workflow `.github/workflows/deploy.yml`:
1. При обновлении ветки `main` GitHub Actions запускает сборку `flutter build web --release --base-href "/pavelshanygin/flutter/"`.
2. Копирует основной сайт (`*.html`, `css/`, `js/`) в корень публикации, а собранный Flutter Web — в подпапку `/flutter/`.
3. Выкладывает итоговый сайт в ветку `gh-pages`, откуда его раздаёт GitHub Pages.

---

## Структура файлов в репозитории

### Основное веб-приложение
- `index.html` — главная страница с карточкой-хабом, выезжающей панелью и кнопкой перехода во Flutter Web.
- `auth.html` — отдельная страница входа через Google / GitHub и просмотра роли.
- `supabase.html` и `supabase-realtime.html` — работа с таблицей `players` в Supabase (обычный режим и в реальном времени).
- `firebase.html` и `firebase-realtime.html` — работа с Firebase Realtime Database (обычный режим и в реальном времени).
- `css/style.css` — общие стили, сетка, цвета и анимации панелей.
- `js/auth-core.js` и `js/auth.js` — логика авторизации и определения ролей `admin` / `viewer`.
- `js/supabase-config.js`, `js/supabase.js`, `js/supabase-realtime.js` — подключение и запросы к Supabase.
- `js/firebase-config.js`, `js/firebase.js`, `js/firebase-realtime.js` — подключение и запросы к Firebase.

### Flutter Web и CI/CD
- `lib/main.dart` — исходный код Flutter-приложения с входом через Google и GitHub (Firebase Auth).
- `pubspec.yaml` — зависимости Flutter (`firebase_core`, `firebase_auth`).
- `web/index.html` — веб-страница запуска Flutter с кнопкой возврата «← На главную».
- `.github/workflows/deploy.yml` — сценарий GitHub Actions для сборки `flutter build web` и публикации на GitHub Pages.

### Android-приложение на Java
- `android_java/` — проект Android Studio (**Dota 2 MMR Tracker**, язык Java).
- `android_java/app/src/main/java/com/pavelshanygin/dota2mmr/MainActivity.java` — логика учёта MMR, расчёта ранга, винрейта и сохранения в `SharedPreferences`.
- `android_java/app/src/main/res/layout/activity_main.xml` — разметка экрана приложения в тёмно-терракотовой теме.
