# Обработка аудио с Whisper API

## Установка

### 1. Установка зависимостей

```bash
npm install
```

Это установит:
- `dotenv` - для загрузки переменных окружения из `.env`
- `form-data` - для отправки файлов в API
- `node-fetch` - для HTTP запросов

### 2. Настройка OpenAI API ключа

1. Получить API ключ: https://platform.openai.com/account/api-keys
2. Отредактировать файл `.env`:

```env
OPENAI_API_KEY=sk-your-actual-api-key-here
AUDIO_FOLDER=./downloaded_audio
```

### 3. Структура проекта

```
whatsapp-web.js/
├── example.js              # Основное приложение
├── audioProcessor.js       # Модуль обработки аудио (новый)
├── package.json            # Зависимости (обновлен)
├── .env                    # Конфигурация (не коммитить!)
├── .env.example            # Пример конфигурации
└── downloaded_audio/       # Папка сохраненных аудиофайлов
```

## Использование

### Автоматическая обработка

Любое входящее аудио/голосовое сообщение будет автоматически:
1. ✅ Загружено и сохранено локально в `downloaded_audio/`
2. ✅ Отправлено на OpenAI Whisper API
3. ✅ Транскрибировано на русский язык
4. ✅ Результат отправлен пользователю в WhatsApp

### Модуль `audioProcessor.js`

Экспортируемые функции:

```javascript
// Инициализация папки
audioProcessor.initAudioFolder();

// Сохранение файла
const filepath = audioProcessor.saveAudioFile(attachmentData, senderId);

// Транскрибация
const transcript = await audioProcessor.transcribeAudio(filepath);

// Полная обработка (сохранение + транскрибация)
const result = await audioProcessor.processAudio(attachmentData, senderId);
```

## Логирование

Консоль покажет:
```
✓ Аудио сохранено: ./downloaded_audio/1701850000123_77028052495_audio.opus
  Формат: audio/ogg; codecs=opus, Размер: 13.12 KB
⏳ Отправляю аудио на Whisper API для транскрибации...
✓ Транскрибация завершена
```

## Переменные окружения (.env)

| Переменная | Описание | Обязательна |
|-----------|---------|-----------|
| `OPENAI_API_KEY` | API ключ OpenAI | ✅ Да |
| `AUDIO_FOLDER` | Путь к папке с аудио | ❌ Опционально (по умолчанию `./downloaded_audio`) |

## Безопасность

⚠️ **Важно**: Никогда не коммитте `.env` файл с API ключом!

1. `.env` добавлен в `.gitignore` (если используется git)
2. Используйте `.env.example` как шаблон
3. Каждый разработчик создает свой `.env` локально

## Стоимость

OpenAI Whisper API стоит **$0.006 за минуту** аудио (примерно).

Обязательно отслеживайте использование:
https://platform.openai.com/account/billing/overview
