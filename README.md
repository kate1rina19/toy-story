# Казки з твоїх іграшок

Застосунок на Vite, React, TypeScript, Tailwind CSS і Capacitor.

## Запуск

1. Виконайте `npm ci`.
2. Скопіюйте `.env.example` у `.env.local` та заповніть конфігурацію Firebase.
3. Виконайте `npm run dev` і відкрийте адресу з виводу Vite.

Для входу увімкніть Email/Password і Google у Firebase Authentication. Додайте домен сайту до дозволених доменів Authentication. Конфігурація Firebase потрапляє до клієнтської збірки, тому доступ до даних потрібно обмежувати правилами Firebase.

## Збірка

- `npm run build` створює вебзбірку в `dist` для GitHub Pages за шляхом `/toy-story/`.
- `npm run build:native` створює збірку з відносними шляхами для Capacitor. Після цього можна виконати `npx cap sync`.

У GitHub Actions задайте змінні репозиторію з назвами `VITE_FIREBASE_*` із файлу `.env.example`. У Settings → Pages виберіть GitHub Actions як джерело.

Сканування, налаштування та гра поки мають сторінки-заглушки. Функції в `src/lib/api.ts` очікують серверні маршрути `/api/recognize`, `/api/generate` і `/api/tts`. Форма раннього доступу поки не надсилає дані.
