/**
 * Audio Processing Module
 * Обработка, сохранение и транскрибация аудиофайлов
 */

const fs = require('fs');
const path = require('path');
const FormData = require('form-data');
const fetch = require('node-fetch');
const ffmpeg = require('fluent-ffmpeg');
const { execSync } = require('child_process');

// Загружаем переменные окружения
require('dotenv').config();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const AUDIO_FOLDER = process.env.AUDIO_FOLDER || './downloaded_audio';
const MAX_AUDIO_DURATION = 30; // максимум 30 секунд

/**
 * Получает длительность аудиофайла в секундах
 * @param {string} filePath - Путь к аудиофайлу
 * @returns {Promise<number>} - Длительность в секундах
 */
async function getAudioDuration(filePath) {
    return new Promise((resolve, reject) => {
        ffmpeg.ffprobe(filePath, (err, metadata) => {
            if (err) {
                reject(err);
            } else {
                const duration = Math.floor(metadata.format.duration);
                resolve(duration);
            }
        });
    });
}

/**
 * Удаляет аудиофайл после обработки
 * @param {string} filePath - Путь к файлу для удаления
 */
function deleteAudioFile(filePath) {
    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log(`✓ Файл удален: ${filePath}`);
        }
    } catch (error) {
        console.error(`✗ Ошибка при удалении файла: ${error.message}`);
    }
}

/**
 * Конвертирует аудиофайл в поддерживаемый формат (mp3)
 * @param {string} inputPath - Путь к исходному файлу
 * @param {string} outputPath - Путь для сохранения конвертированного файла
 * @returns {Promise<string>} - Путь к конвертированному файлу
 */
function convertAudioToMp3(inputPath, outputPath) {
    return new Promise((resolve, reject) => {
        ffmpeg(inputPath)
            .toFormat('mp3')
            .output(outputPath)
            .on('error', (err) => {
                console.error(`✗ Ошибка при конвертации: ${err.message}`);
                reject(err);
            })
            .on('end', () => {
                console.log(`✓ Аудио конвертировано в MP3: ${outputPath}`);
                resolve(outputPath);
            })
            .run();
    });
}

/**
 * Создает папку для сохранения аудиофайлов если её нет
 */
function initAudioFolder() {
    if (!fs.existsSync(AUDIO_FOLDER)) {
        fs.mkdirSync(AUDIO_FOLDER, { recursive: true });
        console.log(`✓ Папка для аудиофайлов создана: ${AUDIO_FOLDER}`);
    }
}

/**
 * Сохраняет аудиофайл на диск
 * @param {Object} attachmentData - Данные медиа из WhatsApp
 * @param {string} senderId - ID отправителя
 * @returns {string} - Путь к сохраненному файлу
 */
function saveAudioFile(attachmentData, senderId) {
    try {
        const timestamp = new Date().getTime();
        const senderName = senderId.split('@')[0];
        const originalFilename = attachmentData.filename || `audio_${timestamp}.opus`;
        const filename = `${timestamp}_${senderName}_${originalFilename}`;
        const filepath = path.join(AUDIO_FOLDER, filename);
        
        const audioBuffer = Buffer.from(attachmentData.data, 'base64');
        fs.writeFileSync(filepath, audioBuffer);
        
        console.log(`✓ Аудио сохранено: ${filepath}`);
        console.log(`  Формат: ${attachmentData.mimetype}, Размер: ${(audioBuffer.length / 1024).toFixed(2)} KB`);
        
        return filepath;
    } catch (error) {
        console.error(`✗ Ошибка при сохранении аудио: ${error.message}`);
        throw error;
    }
}

/**
 * Переводит текст между казахским и русским языками
 * @param {string} text - Текст для перевода
 * @param {string} sourceLanguage - Язык источника (kk или ru)
 * @returns {Promise<string>} - Переведенный текст
 */
async function translateText(text, sourceLanguage) {
    try {
        if (!OPENAI_API_KEY || OPENAI_API_KEY === 'sk-your-api-key-here') {
            throw new Error('OPENAI_API_KEY не установлен в .env файле');
        }
        
        const targetLanguage = sourceLanguage === 'kk' ? 'русский' : 'казахский';
        const systemPrompt = sourceLanguage === 'kk' 
            ? `Ты профессиональный переводчик с казахского языка на русский. Твоя задача - передать смысл и суть текста, даже если в исходном тексте есть ошибки или опечатки. Постарайся понять намерение говорящего и дать естественный, грамматически правильный перевод на русском языке. Только выведи перевод, без пояснений.`
            : `Ты профессиональный переводчик с русского языка на казахский. Твоя задача - передать смысл и суть текста, даже если в исходном тексте есть ошибки или опечатки. Постарайся понять намерение говорящего и дать естественный, грамматически правильный перевод на казахском языке. Только выведи перевод, без пояснений.`;
        
        console.log(`⏳ Отправляю текст на перевод (${sourceLanguage === 'kk' ? 'kk → ru' : 'ru → kk'})...`);
        
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${OPENAI_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [
                    {
                        role: 'system',
                        content: systemPrompt
                    },
                    {
                        role: 'user',
                        content: text
                    }
                ],
                temperature: 0.3,
                max_tokens: 1000
            })
        });
        
        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`Translation API error: ${response.statusText} - ${errorData}`);
        }
        
        const result = await response.json();
        const translatedText = result.choices[0].message.content.trim();
        
        console.log(`✓ Перевод завершен`);
        return translatedText;
    } catch (error) {
        console.error(`✗ Ошибка при переводе: ${error.message}`);
        throw error;
    }
}

/**
 * Отправляет аудиофайл в OpenAI Whisper API для транскрибации
 * Автоматически определяет язык аудио
 * @param {string} filePath - Путь к аудиофайлу
 * @returns {Promise<Object>} - Объект с текстом и определенным языком
 */
async function transcribeAudio(filePath) {
    try {
        if (!OPENAI_API_KEY || OPENAI_API_KEY === 'sk-your-api-key-here') {
            throw new Error('OPENAI_API_KEY не установлен в .env файле');
        }
        
        // Конвертируем в MP3 если нужно
        let audioPath = filePath;
        let mp3Path = null;
        const ext = path.extname(filePath).toLowerCase();
        
        if (ext === '.opus' || ext === '.ogg') {
            mp3Path = filePath.replace(/\.[^.]+$/, '.mp3');
            console.log(`⏳ Конвертирую аудио в MP3...`);
            audioPath = await convertAudioToMp3(filePath, mp3Path);
        }
        
        // Проверяем длительность аудио
        console.log(`⏳ Проверяю длительность аудио...`);
        const duration = await getAudioDuration(audioPath);
        console.log(`📹 Длительность аудио: ${duration} секунд`);
        
        if (duration > MAX_AUDIO_DURATION) {
            deleteAudioFile(filePath);
            if (mp3Path) {
                deleteAudioFile(mp3Path);
            }
            throw new Error(`Аудио слишком длинное (${duration}с). Максимум: ${MAX_AUDIO_DURATION}с`);
        }
        
        const fileStream = fs.createReadStream(audioPath);
        const formData = new FormData();
        
        formData.append('file', fileStream);
        formData.append('model', 'gpt-4o-transcribe');
        // Указываем казахский в приоритете (будет использоваться для распознавания)
        formData.append('language', 'kk');
        
        console.log(`⏳ Отправляю аудио на Whisper API (gpt-4o-transcribe)...`);
        
        const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${OPENAI_API_KEY}`,
                ...formData.getHeaders()
            },
            body: formData
        });
        
        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`Whisper API error: ${response.statusText} - ${errorData}`);
        }
        
        const result = await response.json();
        console.log(`✓ Транскрибация завершена`);
        console.log(`📊 Полный ответ от API:`, JSON.stringify(result, null, 2));
        
        // Определяем язык по символам (казахский имеет специфические буквы)
        const text = result.text;
        const kazakhLetters = /[ғғққңңөөұұүүәәіі]/gi;
        const isKazakh = kazakhLetters.test(text);
        const detectedLanguage = isKazakh ? 'kk' : 'ru';
        
        console.log(`🔍 Определен язык по символам: ${isKazakh ? '🇰🇿 Казахский' : '🇷🇺 Русский'}`);
        
        // Удаляем оба файла (исходный и конвертированный)
        deleteAudioFile(filePath);
        if (mp3Path) {
            deleteAudioFile(mp3Path);
        }
        
        return {
            text: result.text,
            language: detectedLanguage
        };
    } catch (error) {
        console.error(`✗ Ошибка при транскрибации: ${error.message}`);
        throw error;
    }
}

/**
 * Обрабатывает входящее аудио: сохраняет, транскрибирует и переводит
 * @param {Object} attachmentData - Данные медиа из WhatsApp
 * @param {string} senderId - ID отправителя
 * @returns {Promise<Object>} - Объект с путем файла, транскрибацией и переводом
 */
async function processAudio(attachmentData, senderId) {
    try {
        initAudioFolder();
        
        // Сохраняем файл
        const filepath = saveAudioFile(attachmentData, senderId);
        
        // Транскрибируем (определяем язык по символам)
        const transcriptionResult = await transcribeAudio(filepath);
        
        // Маппинг языков
        const languageNames = {
            'kk': '🇰🇿 Казахский',
            'ru': '🇷🇺 Русский'
        };
        
        const detectedLanguage = transcriptionResult.language;
        const languageLabel = languageNames[detectedLanguage] || '⚠️ Неизвестный язык';
        
        console.log(`✓ Определен язык: ${languageLabel}`);
        
        // Переводим текст на другой язык
        let translatedText;
        try {
            translatedText = await translateText(transcriptionResult.text, detectedLanguage);
        } catch (translateError) {
            console.error(`⚠️ Ошибка перевода, показываем только оригинальный текст`);
            translatedText = null;
        }
        
        // Формируем сообщение
        let message = `✓ ${languageLabel}\n\n${transcriptionResult.text}`;
        if (translatedText) {
            const targetLanguageName = detectedLanguage === 'kk' ? '🇷🇺 Русский' : '🇰🇿 Казахский';
            message += `\n\n${targetLanguageName}\n\n${translatedText}`;
        }
        
        return {
            success: true,
            filepath,
            transcript: transcriptionResult.text,
            translation: translatedText,
            language: detectedLanguage,
            message: message
        };
    } catch (error) {
        return {
            success: false,
            error: error.message,
            message: `⚠️ Ошибка при обработке аудио: ${error.message}`
        };
    }
}

module.exports = {
    initAudioFolder,
    saveAudioFile,
    deleteAudioFile,
    getAudioDuration,
    transcribeAudio,
    convertAudioToMp3,
    translateText,
    processAudio
};
