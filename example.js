const { Client, Location, Poll, List, Buttons, LocalAuth } = require('./index');
const audioProcessor = require('./audioProcessor');

// Инициализируем папку для аудио
audioProcessor.initAudioFolder();

const client = new Client({
    authStrategy: new LocalAuth(),
    // proxyAuthentication: { username: 'username', password: 'password' },
    /**
     * Эта опция изменяет имя браузера на пользовательское.
     */
    // deviceName: 'Ваше пользовательское имя',
    /**
     * Эта опция изменяет тип браузера. Влияет на иконку браузера
     * в разделе 'связанные устройства'.
     * Допустимые значения: 'Chrome' | 'Firefox' | 'IE' | 'Opera' | 'Safari' | 'Edge'.
     * Если передано другое значение, иконка браузера будет серой.
     */
    // browserName: 'Firefox',
    puppeteer: { 
        // args: ['--proxy-server=proxy-server-that-requires-authentication.example.com'],
        headless: false,
    },
    // pairWithPhoneNumber: {
    //     phoneNumber: '96170100100' // Сопряжение по номеру телефона (формат: <КОД_СТРАНЫ><НОМЕР>)
    //     showNotification: true,
    //     intervalMs: 180000 // Время обновления кода сопряжения в миллисекундах, по умолчанию 3 минуты
    // }
});

// Инициализация клиента не завершается до события ready.
client.initialize();

client.on('loading_screen', (percent, message) => {
    console.log('LOADING SCREEN', percent, message);
});

client.on('qr', async (qr) => {
    // ПРИМЕЧАНИЕ: Это событие не срабатывает, если указана сессия.
    console.log('QR RECEIVED', qr);
});

client.on('code', (code) => {
    console.log('Pairing code:',code);
});

client.on('authenticated', () => {
    console.log('AUTHENTICATED');
});

client.on('auth_failure', msg => {
    // Срабатывает, если восстановление сессии было неудачным
    console.error('AUTHENTICATION FAILURE', msg);
});

client.on('ready', async () => {
    console.log('READY');
    const debugWWebVersion = await client.getWWebVersion();
    console.log(`WWebVersion = ${debugWWebVersion}`);

    client.pupPage.on('pageerror', function(err) {
        console.log('Page error: ' + err.toString());
    });
    client.pupPage.on('error', function(err) {
        console.log('Page error: ' + err.toString());
    });
    
});

client.on('message', async msg => {
    console.log('MESSAGE RECEIVED', msg);

    if (msg.body === '!ping reply') {
        // Отправить новое сообщение как ответ на текущее
        msg.reply('pong');

    } else if (msg.body === '!ping') {
        // Отправить новое сообщение в тот же чат
        client.sendMessage(msg.from, 'pong');

    } else if (msg.body.startsWith('!sendto ')) {
        // Отправить сообщение напрямую на конкретный ID
        let number = msg.body.split(' ')[1];
        let messageIndex = msg.body.indexOf(number) + number.length;
        let message = msg.body.slice(messageIndex, msg.body.length);
        number = number.includes('@c.us') ? number : `${number}@c.us`;
        let chat = await msg.getChat();
        chat.sendSeen();
        client.sendMessage(number, message);

    } else if (msg.body.startsWith('!subject ')) {
        // Изменить название группы
        let chat = await msg.getChat();
        if (chat.isGroup) {
            let newSubject = msg.body.slice(9);
            chat.setSubject(newSubject);
        } else {
            msg.reply('This command can only be used in a group!');
        }
    } else if (msg.body.startsWith('!echo ')) {
        // Ответить тем же сообщением
        msg.reply(msg.body.slice(6));
    } else if (msg.body.startsWith('!preview ')) {
        const text = msg.body.slice(9);
        msg.reply(text, null, { linkPreview: true });
    } else if (msg.body.startsWith('!desc ')) {
        // Изменить описание группы
        let chat = await msg.getChat();
        if (chat.isGroup) {
            let newDescription = msg.body.slice(6);
            chat.setDescription(newDescription);
        } else {
            msg.reply('This command can only be used in a group!');
        }
    } else if (msg.body === '!leave') {
        // Покинуть группу
        let chat = await msg.getChat();
        if (chat.isGroup) {
            chat.leave();
        } else {
            msg.reply('This command can only be used in a group!');
        }
    } else if (msg.body.startsWith('!join ')) {
        const inviteCode = msg.body.split(' ')[1];
        try {
            await client.acceptInvite(inviteCode);
            msg.reply('Joined the group!');
        } catch (e) {
            msg.reply('That invite code seems to be invalid.');
        }
    } else if (msg.body.startsWith('!addmembers')) {
        const group = await msg.getChat();
        const result = await group.addParticipants(['number1@c.us', 'number2@c.us', 'number3@c.us']);
        /**
         * Пример результата выполнения:
         *
         * {
         *   'number1@c.us': {
         *     code: 200,
         *     message: 'Участник успешно добавлен',
         *     isInviteV4Sent: false
         *   },
         *   'number2@c.us': {
         *     code: 403,
         *     message: 'Участник может быть добавлен только приватным приглашением',
         *     isInviteV4Sent: true
         *   },
         *   'number3@c.us': {
         *     code: 404,
         *     message: 'Номер телефона не зарегистрирован в WhatsApp',
         *     isInviteV4Sent: false
         *   }
         * }
         *
         * Дополнительные примеры:
         * @see https://github.com/pedroslopez/whatsapp-web.js/pull/2344#usage-example1
         */
        console.log(result);
    } else if (msg.body === '!creategroup') {
        const partitipantsToAdd = ['number1@c.us', 'number2@c.us', 'number3@c.us'];
        const result = await client.createGroup('Group Title', partitipantsToAdd);
        /**
         * Пример результата выполнения:
         * {
         *   title: 'Название Группы',
         *   gid: {
         *     server: 'g.us',
         *     user: '1111111111',
         *     _serialized: '1111111111@g.us'
         *   },
         *   participants: {
         *     'botNumber@c.us': {
         *       statusCode: 200,
         *       message: 'Участник успешно добавлен',
         *       isGroupCreator: true,
         *       isInviteV4Sent: false
         *     },
         *     'number1@c.us': {
         *       statusCode: 200,
         *       message: 'Участник успешно добавлен',
         *       isGroupCreator: false,
         *       isInviteV4Sent: false
         *     },
         *     'number2@c.us': {
         *       statusCode: 403,
         *       message: 'Участник может быть добавлен только приватным приглашением',
         *       isGroupCreator: false,
         *       isInviteV4Sent: true
         *     },
         *     'number3@c.us': {
         *       statusCode: 404,
         *       message: 'Номер телефона не зарегистрирован в WhatsApp',
         *       isGroupCreator: false,
         *       isInviteV4Sent: false
         *     }
         *   }
         * }
         *
         * Дополнительные примеры:
         * @see https://github.com/pedroslopez/whatsapp-web.js/pull/2344#usage-example2
         */
        console.log(result);
    } else if (msg.body === '!groupinfo') {
        let chat = await msg.getChat();
        if (chat.isGroup) {
            msg.reply(`
                *Group Details*
                Name: ${chat.name}
                Description: ${chat.description}
                Created At: ${chat.createdAt.toString()}
                Created By: ${chat.owner.user}
                Participant count: ${chat.participants.length}
            `);
        } else {
            msg.reply('This command can only be used in a group!');
        }
    } else if (msg.body === '!chats') {
        const chats = await client.getChats();
        client.sendMessage(msg.from, `The bot has ${chats.length} chats open.`);
    } else if (msg.body === '!info') {
        let info = client.info;
        client.sendMessage(msg.from, `
            *Connection info*
            User name: ${info.pushname}
            My number: ${info.wid.user}
            Platform: ${info.platform}
        `);
    } else if (msg.body === '!mediainfo' && msg.hasMedia) {
        const attachmentData = await msg.downloadMedia();
        msg.reply(`
            *Media info*
            MimeType: ${attachmentData.mimetype}
            Filename: ${attachmentData.filename}
            Data (length): ${attachmentData.data.length}
        `);
    } else if ((msg.type === 'ptt' || msg.type === 'audio') && msg.hasMedia) {
        // Обработка входящего аудио/голосового сообщения (ptt = push-to-talk)
        try {
            const chat = await msg.getChat();
            // Показываем статус "набирает сообщение" вместо текстового сообщения
            chat.sendStateTyping();
            
            const attachmentData = await msg.downloadMedia();
            const result = await audioProcessor.processAudio(attachmentData, msg.from);
            
            // Очищаем статус перед отправкой результата
            chat.clearState();
            
            if (result.success) {
                msg.reply(result.message);
            } else {
                msg.reply(result.message);
            }
        } catch (error) {
            console.error(`✗ Ошибка при обработке аудио: ${error.message}`);
            msg.reply(`⚠️ Ошибка при обработке аудио: ${error.message}`);
        }
    } else if (msg.body === '!quoteinfo' && msg.hasQuotedMsg) {
        const quotedMsg = await msg.getQuotedMessage();

        quotedMsg.reply(`
            ID: ${quotedMsg.id._serialized}
            Type: ${quotedMsg.type}
            Author: ${quotedMsg.author || quotedMsg.from}
            Timestamp: ${quotedMsg.timestamp}
            Has Media? ${quotedMsg.hasMedia}
        `);
    } else if (msg.body === '!resendmedia' && msg.hasQuotedMsg) {
        const quotedMsg = await msg.getQuotedMessage();
        if (quotedMsg.hasMedia) {
            const attachmentData = await quotedMsg.downloadMedia();
            client.sendMessage(msg.from, attachmentData, { caption: 'Here\'s your requested media.' });
        }
        if (quotedMsg.hasMedia && quotedMsg.type === 'audio') {
            const audio = await quotedMsg.downloadMedia();
            await client.sendMessage(msg.from, audio, { sendAudioAsVoice: true });
        }
    } else if (msg.body === '!isviewonce' && msg.hasQuotedMsg) {
        const quotedMsg = await msg.getQuotedMessage();
        if (quotedMsg.hasMedia) {
            const media = await quotedMsg.downloadMedia();
            await client.sendMessage(msg.from, media, { isViewOnce: true });
        }
    } else if (msg.body === '!location') {
        // только широта и долгота
        await msg.reply(new Location(37.422, -122.084));
        // местоположение только с названием
        await msg.reply(new Location(37.422, -122.084, { name: 'Googleplex' }));
        // местоположение только с адресом
        await msg.reply(new Location(37.422, -122.084, { address: '1600 Amphitheatre Pkwy, Mountain View, CA 94043, USA' }));
        // местоположение с названием, адресом и ссылкой
        await msg.reply(new Location(37.422, -122.084, { name: 'Googleplex', address: '1600 Amphitheatre Pkwy, Mountain View, CA 94043, USA', url: 'https://google.com' }));
    } else if (msg.location) {
        msg.reply(msg.location);
    } else if (msg.body.startsWith('!status ')) {
        const newStatus = msg.body.split(' ')[1];
        await client.setStatus(newStatus);
        msg.reply(`Status was updated to *${newStatus}*`);
    } else if (msg.body === '!mentionUsers') {
        const chat = await msg.getChat();
        const userNumber = 'XXXXXXXXXX';
        /**
         * Для упоминания одного пользователя передавайте ID пользователя в свойство 'mentions',
         * не оборачивая в Array, и номер телефона в текст сообщения:
         */
        await chat.sendMessage(`Hi @${userNumber}`, {
            mentions: userNumber + '@c.us'
        });
        // Для упоминания списка пользователей:
        await chat.sendMessage(`Hi @${userNumber}, @${userNumber}`, {
            mentions: [userNumber + '@c.us', userNumber + '@c.us']
        });
    } else if (msg.body === '!mentionGroups') {
        const chat = await msg.getChat();
        const groupId = 'YYYYYYYYYY@g.us';
        /**
         * Отправляет кликабельные упоминания групп, как и упоминания пользователей.
         * При клике на упоминание открывается чат упомянутой группы.
         * 'groupMentions.subject' может быть произвольным
         * 
         * @note Пользователи, не участвующие в упомянутой группе,
         * не смогут кликнуть на упоминание группы, то же если группа не существует
         *
         * Для упоминания одной группы:
         */
        await chat.sendMessage(`Check the last message here: @${groupId}`, {
            groupMentions: { subject: 'GroupSubject', id: groupId }
        });
        // Для упоминания списка групп:
        await chat.sendMessage(`Check the last message in these groups: @${groupId}, @${groupId}`, {
            groupMentions: [
                { subject: 'FirstGroup', id: groupId },
                { subject: 'SecondGroup', id: groupId }
            ]
        });
    } else if (msg.body === '!getGroupMentions') {
        // Получить упоминания групп из сообщения:
        const groupId = 'ZZZZZZZZZZ@g.us';
        const msg = await client.sendMessage('chatId', `Check the last message here: @${groupId}`, {
            groupMentions: { subject: 'GroupSubject', id: groupId }
        });
        /** {@link groupMentions} это массив объектов `GroupChat` */
        const groupMentions = await msg.getGroupMentions();
        console.log(groupMentions);
    } else if (msg.body === '!delete') {
        if (msg.hasQuotedMsg) {
            const quotedMsg = await msg.getQuotedMessage();
            if (quotedMsg.fromMe) {
                quotedMsg.delete(true);
            } else {
                msg.reply('I can only delete my own messages');
            }
        }
    } else if (msg.body === '!pin') {
        const chat = await msg.getChat();
        await chat.pin();
    } else if (msg.body === '!archive') {
        const chat = await msg.getChat();
        await chat.archive();
    } else if (msg.body === '!mute') {
        const chat = await msg.getChat();
        // отключить звук чата на 20 секунд
        const unmuteDate = new Date();
        unmuteDate.setSeconds(unmuteDate.getSeconds() + 20);
        await chat.mute(unmuteDate);
    } else if (msg.body === '!typing') {
        const chat = await msg.getChat();
        // эмулирует ввод текста в чате
        chat.sendStateTyping();
    } else if (msg.body === '!recording') {
        const chat = await msg.getChat();
        // эмулирует запись голоса в чате
        chat.sendStateRecording();
    } else if (msg.body === '!clearstate') {
        const chat = await msg.getChat();
        // остановить ввод или запись в чате
        chat.clearState();
    } else if (msg.body === '!jumpto') {
        if (msg.hasQuotedMsg) {
            const quotedMsg = await msg.getQuotedMessage();
            client.interface.openChatWindowAt(quotedMsg.id._serialized);
        }
    } else if (msg.body === '!buttons') {
        let button = new Buttons('Button body', [{ body: 'bt1' }, { body: 'bt2' }, { body: 'bt3' }], 'title', 'footer');
        client.sendMessage(msg.from, button);
    } else if (msg.body === '!list') {
        let sections = [
            { title: 'sectionTitle', rows: [{ title: 'ListItem1', description: 'desc' }, { title: 'ListItem2' }] }
        ];
        let list = new List('List body', 'btnText', sections, 'Title', 'footer');
        client.sendMessage(msg.from, list);
    } else if (msg.body === '!reaction') {
        await msg.react('👍');
    } else if (msg.body === '!sendpoll') {
        /** По умолчанию опрос создается как голосование с одним выбором: */
        await msg.reply(new Poll('Winter or Summer?', ['Winter', 'Summer']));
        /** Если вы хотите создать опрос с множественным выбором, установите allowMultipleAnswers в true: */
        await msg.reply(new Poll('Cats or Dogs?', ['Cats', 'Dogs'], { allowMultipleAnswers: true }));
        /**
         * Вы можете предоставить пользовательский секрет сообщения, который может использоваться как ID опроса:
         * @note Это должен быть уникальный вектор длиной 32
         */
        await msg.reply(
            new Poll('Cats or Dogs?', ['Cats', 'Dogs'], {
                messageSecret: [
                    1, 2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
                ]
            })
        );
    } else if (msg.body === '!vote') {
        if (msg.hasQuotedMsg) {
            const quotedMsg = await msg.getQuotedMessage();
            if (quotedMsg.type === 'poll_creation') {
                await quotedMsg.vote(msg.body.replace('!vote', ''));
            } else {
                msg.reply('Can only be used on poll messages');
            }
        }
    } else if (msg.body === '!edit') {
        if (msg.hasQuotedMsg) {
            const quotedMsg = await msg.getQuotedMessage();
            if (quotedMsg.fromMe) {
                await quotedMsg.edit(msg.body.replace('!edit', ''));
            } else {
                msg.reply('I can only edit my own messages');
            }
        }
    } else if (msg.body === '!updatelabels') {
        const chat = await msg.getChat();
        await chat.changeLabels([0, 1]);
    } else if (msg.body === '!addlabels') {
        const chat = await msg.getChat();
        let labels = (await chat.getLabels()).map((l) => l.id);
        labels.push('0');
        labels.push('1');
        await chat.changeLabels(labels);
    } else if (msg.body === '!removelabels') {
        const chat = await msg.getChat();
        await chat.changeLabels([]);
    } else if (msg.body === '!approverequest') {
        /**
         * Представлены примеры одобрения запросов о членстве, аналогичные примеры для отклонения запросов.
         * Для одобрения запроса о членстве от конкретного пользователя:
         */
        await client.approveGroupMembershipRequests(msg.from, { requesterIds: 'number@c.us' });
        /** То же самое для выполнения на объекте группы (не нужно предоставлять ID группы): */
        const group = await msg.getChat();
        await group.approveGroupMembershipRequests({ requesterIds: 'number@c.us' });
        /** Для одобрения нескольких запросов о членстве: */
        const approval = await client.approveGroupMembershipRequests(msg.from, {
            requesterIds: ['number1@c.us', 'number2@c.us']
        });
        /**
         * Пример результата выполнения:
         * [
         *   {
         *     requesterId: 'number1@c.us',
         *     message: 'Успешно одобрено'
         *   },
         *   {
         *     requesterId: 'number2@c.us',
         *     error: 404,
         *     message: 'ParticipantRequestNotFoundError'
         *   }
         * ]
         *
         */
        console.log(approval);
        /** Для одобрения всех существующих запросов о членстве (просто не предоставляйте ID пользователей): */
        await client.approveGroupMembershipRequests(msg.from);
        /** Для изменения значения sleep на 300 мс: */
        await client.approveGroupMembershipRequests(msg.from, {
            requesterIds: ['number1@c.us', 'number2@c.us'],
            sleep: 300
        });
        /** Для изменения значения sleep на случайное значение между 100 и 300 мс: */
        await client.approveGroupMembershipRequests(msg.from, {
            requesterIds: ['number1@c.us', 'number2@c.us'],
            sleep: [100, 300]
        });
        /** Для явного отключения sleep: */
        await client.approveGroupMembershipRequests(msg.from, {
            requesterIds: ['number1@c.us', 'number2@c.us'],
            sleep: null
        });
    } else if (msg.body === '!pinmsg') {
        /**
         * Закрепляет сообщение в чате, метод принимает число в секундах для закрепления.
         * Значения по умолчанию в WhatsApp для продолжительности:
         * 1. 86400 для 24 часов
         * 2. 604800 для 7 дней
         * 3. 2592000 для 30 дней
         * Вы можете передать свое значение:
         */
        const result = await msg.pin(60); // Закрепит сообщение на 1 минуту
        console.log(result); // True если операция завершена успешно, false в противном случае
    } else if (msg.body === '!howManyConnections') {
        /**
         * Получить количество устройств пользователя по ID
         * Каждое подключение WaWeb считается одним устройством, и телефон (если он есть) считается одним
         * Таким образом, для обычного пользователя с одним подключением WaWeb должно вернуться "2"
         */
        let deviceCount = await client.getContactDeviceCount(msg.from);
        await msg.reply(`You have *${deviceCount}* devices connected`);
    } else if (msg.body === '!syncHistory') {
        const isSynced = await client.syncHistory(msg.from);
        // Или через объект Chat:
        // const chat = await client.getChatById(msg.from);
        // const isSynced = await chat.syncHistory();
        
        await msg.reply(isSynced ? 'Историческая переписка синхронизируется..' : 'Нет исторической переписки для синхронизации.');
    } else if (msg.body === '!statuses') {
        const statuses = await client.getBroadcasts();
        console.log(statuses);
        const chat = await statuses[0]?.getChat(); // Получить чат пользователя первого статуса
        console.log(chat);
    } else if (msg.body === '!sendMediaHD' && msg.hasQuotedMsg) {
        const quotedMsg = await msg.getQuotedMessage();
        if (quotedMsg.hasMedia) {
            const media = await quotedMsg.downloadMedia();
            await client.sendMessage(msg.from, media, { sendMediaAsHd: true });
        }
    } else if (msg.body === '!parseVCard') {
        const vCard =
            'BEGIN:VCARD\n' +
            'VERSION:3.0\n' +
            'FN:John Doe\n' +
            'ORG:Microsoft;\n' +
            'EMAIL;type=INTERNET:john.doe@gmail.com\n' +
            'URL:www.johndoe.com\n' +
            'TEL;type=CELL;type=VOICE;waid=18006427676:+1 (800) 642 7676\n' +
            'END:VCARD';
        const vCardExtended =
            'BEGIN:VCARD\n' +
            'VERSION:3.0\n' +
            'FN:John Doe\n' +
            'ORG:Microsoft;\n' +
            'item1.TEL:+1 (800) 642 7676\n' +
            'item1.X-ABLabel:USA Customer Service\n' +
            'item2.TEL:+55 11 4706 0900\n' +
            'item2.X-ABLabel:Brazil Customer Service\n' +
            'PHOTO;BASE64:here you can paste a binary data of a contact photo in Base64 encoding\n' +
            'END:VCARD';
        const userId = 'XXXXXXXXXX@c.us';
        await client.sendMessage(userId, vCard);
        await client.sendMessage(userId, vCardExtended);
    } else if (msg.body === '!changeSync') {
        // ПРИМЕЧАНИЕ: это действие вступит в силу после перезагрузки клиента.
        const backgroundSync = await client.setBackgroundSync(true);
        console.log(backgroundSync);
    }
});

client.on('message_create', async (msg) => {
    // Срабатывает при создании всех сообщений, включая ваши собственные
    if (msg.fromMe) {
        // делать что-то здесь
    }

    // Открепляет сообщение
    if (msg.fromMe && msg.body.startsWith('!unpin')) {
        const pinnedMsg = await msg.getQuotedMessage();
        if (pinnedMsg) {
            // Открепит сообщение
            const result = await pinnedMsg.unpin();
            console.log(result); // True если операция завершена успешно, false в противном случае
        }
    }
});

client.on('message_ciphertext', (msg) => {
    // Получение новых входящих зашифрованных сообщений
    // msg.type === 'ciphertext'
    msg.body = 'Ожидание этого сообщения. Проверьте ваш телефон.';
    
    // делать что-то здесь
});

client.on('message_revoke_everyone', async (after, before) => {
    // Срабатывает, когда сообщение удаляется кем-либо (включая вас)
    console.log(after); // сообщение после удаления
    if (before) {
        console.log(before); // сообщение до удаления
    }
});

client.on('message_revoke_me', async (msg) => {
    // Срабатывает, когда сообщение удаляется только в вашем виде.
    console.log(msg.body); // сообщение до удаления
});

client.on('message_ack', (msg, ack) => {
    /*
        == ЗНАЧЕНИЯ ПОДТВЕРЖДЕНИЯ ==
        ACK_ERROR: -1
        ACK_PENDING: 0
        ACK_SERVER: 1
        ACK_DEVICE: 2
        ACK_READ: 3
        ACK_PLAYED: 4
    */

    if (ack == 3) {
        // Сообщение было прочитано
    }
});

client.on('group_join', (notification) => {
    // Пользователь присоединился или был добавлен в группу.
    console.log('join', notification);
    notification.reply('User joined.');
});

client.on('group_leave', (notification) => {
    // Пользователь покинул или был исключен из группы.
    console.log('leave', notification);
    notification.reply('User left.');
});

client.on('group_update', (notification) => {
    // Фото группы, название или описание обновлены.
    console.log('update', notification);
});

client.on('change_state', state => {
    console.log('CHANGE STATE', state);
});

// Измените на false, если вы не хотите отклонять входящие вызовы
let rejectCalls = true;

client.on('call', async (call) => {
    console.log('Call received, rejecting. GOTO Line 261 to disable', call);
    if (rejectCalls) await call.reject();
    await client.sendMessage(call.from, `[${call.fromMe ? 'Outgoing' : 'Incoming'}] Phone call from ${call.from}, type ${call.isGroup ? 'group' : ''} ${call.isVideo ? 'video' : 'audio'} call. ${rejectCalls ? 'This call was automatically rejected by the script.' : ''}`);
});

client.on('disconnected', (reason) => {
    console.log('Client was logged out', reason);
});

client.on('contact_changed', async (message, oldId, newId, isContact) => {
    /** Время, когда произошло событие. */
    const eventTime = (new Date(message.timestamp * 1000)).toLocaleString();

    console.log(
        `The contact ${oldId.slice(0, -5)}` +
        `${!isContact ? ' that participates in group ' +
            `${(await client.getChatById(message.to ?? message.from)).name} ` : ' '}` +
        `changed their phone number\nat ${eventTime}.\n` +
        `Their new phone number is ${newId.slice(0, -5)}.\n`);

    /**
     * Информация о параметре {message}:
     * 
     * 1. Если уведомление было отправлено из-за того, что участник группы изменил номер телефона:
     * @param {message.author} это ID участника до изменения.
     * @param {message.recipients[0]} это ID участника после изменения (новый).
     * 
     * 1.1 Если контакт, который изменил номер, БЫЛ в списке контактов текущего пользователя на момент изменения:
     * @param {message.to} это ID чата группы, где было отправлено событие.
     * @param {message.from} это ID текущего пользователя, который получил уведомление в группе.
     * Также @param {message.fromMe} равен TRUE.
     * 
     * 1.2 Иначе:
     * @param {message.from} это ID чата группы, где было отправлено событие.
     * @param {message.to} это @type {undefined}.
     * Также @param {message.fromMe} равен FALSE.
     * 
     * 2. Если уведомление было отправлено из-за того, что контакт изменил номер телефона:
     * @param {message.templateParams} это массив двух ID пользователей:
     * старый (до изменения) и новый, отсортированные в алфавитном порядке.
     * @param {message.from} это ID текущего пользователя, который имеет чат с пользователем,
     * чей номер телефона был изменен.
     * @param {message.to} это ID пользователя (после изменения), с которым текущий пользователь имеет чат.
     */
});

client.on('group_admin_changed', (notification) => {
    if (notification.type === 'promote') {
        /** 
          * Срабатывает, когда текущий пользователь повышается до администратора.
          * {@link notification.author} это пользователь, который выполняет действие по повышению/понижению текущего пользователя.
          */
        console.log(`You were promoted by ${notification.author}`);
    } else if (notification.type === 'demote')
        /** Срабатывает, когда текущий пользователь понижается до обычного пользователя. */
        console.log(`You were demoted by ${notification.author}`);
});

client.on('group_membership_request', async (notification) => {
    /**
     * Пример результата уведомления:
     * {
     *     id: {
     *         fromMe: false,
     *         remote: 'groupId@g.us',
     *         id: '123123123132132132',
     *         participant: 'number@c.us',
     *         _serialized: 'false_groupId@g.us_123123123132132132_number@c.us'
     *     },
     *     body: '',
     *     type: 'created_membership_requests',
     *     timestamp: 1694456538,
     *     chatId: 'groupId@g.us',
     *     author: 'number@c.us',
     *     recipientIds: []
     * }
     *
     */
    console.log(notification);
    /** Вы можете одобрить или отклонить вновь появившийся запрос о членстве: */
    await client.approveGroupMembershipRequestss(notification.chatId, notification.author);
    await client.rejectGroupMembershipRequests(notification.chatId, notification.author);
});

client.on('message_reaction', async (reaction) => {
    console.log('REACTION RECEIVED', reaction);
});

client.on('vote_update', (vote) => {
    /** Голос, который был затронут: */
    console.log(vote);
});
