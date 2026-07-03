# Adriano — Links Portfolio

Простая link-in-bio страница (Vite, без фреймворков, чистые HTML/CSS/JS).

## Запуск

```bash
bun install
bun dev
```

Откроется адрес из терминала (обычно `http://localhost:5173`).

## Сборка

```bash
bun run build
```

Собранные файлы появятся в `dist/`. При деплое на GitHub Pages `404.html` в корне подхватывается автоматически как страница ошибки.

## Структура

```
├── index.html      — главная страница
├── 404.html         — страница "не найдено"
├── css/style.css     — стили (цвета вынесены в :root)
├── js/main.js        — логика аккордеона
├── png/pfp.png        — аватар
└── favicon.svg        — иконка вкладки
```

## Что можно поменять быстро

- Цвет темы — переменные `--primary-color` / `--secondary-color` в начале `css/style.css`.
- Текст цитаты — `.quote-box` в `index.html`.
- Ссылки — блок `.social-row` в `index.html`.
- Содержимое разворачивающихся блоков — `.accordion-body` в `index.html`.
