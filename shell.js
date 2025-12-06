/**
* ==== wwebjs-shell ====
* Используется для быстрого тестирования функций библиотеки
* 
* Запуск `npm run shell` запустит WhatsApp Web с headless=false
* а затем перенесет вас в Node REPL с `client` в контексте. 
*/

const repl = require('repl');

const { Client, LocalAuth } = require('./index');

const client = new Client({
    puppeteer: { headless: false }, 
    authStrategy: new LocalAuth()
});

console.log('Инициализация...');

client.initialize();

client.on('qr', () => {
    console.log('Пожалуйста, отсканируйте QR-код в браузере.');
});

client.on('authenticated', (session) => {
    console.log(JSON.stringify(session));
});

client.on('ready', () => {
    const shell = repl.start('wwebjs> ');
    shell.context.client = client;
    shell.on('exit', async () => {
        await client.destroy();
    });
});
