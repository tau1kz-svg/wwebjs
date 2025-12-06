
import { EventEmitter } from 'events'
import { RequestInit } from 'node-fetch'
import * as puppeteer from 'puppeteer'
import InterfaceController from './src/util/InterfaceController'

declare namespace WAWebJS {

    export class Client extends EventEmitter {
        constructor(options: ClientOptions)

        /** Текущая информация о подключении */
        public info: ClientInfo

        /** Страница Puppeteer, запускающая WhatsApp Web */
        pupPage?: puppeteer.Page

        /** Браузер Puppeteer, запускающий WhatsApp Web */
        pupBrowser?: puppeteer.Browser

        /** Интерфейс взаимодействия клиента */
        interface?: InterfaceController

        /** Принимает приглашение присоединиться к группе */
        acceptInvite(inviteCode: string): Promise<string>

        /** Принимает приглашение стать админом канала и повышает текущего пользователя до администратора канала */
        acceptChannelAdminInvite(channelId: string): Promise<boolean>

        /** Отзывает приглашение администратора канала, отправленное владельцем канала */
        revokeChannelAdminInvite(channelId: string, userId: string): Promise<boolean>

        /** Понижает администратора канала до обычного подписчика (может использоваться и для самопонижения) */
        demoteChannelAdmin(channelId: string, userId: string): Promise<boolean>

        /** Принимает приватное приглашение присоединиться к группе (v4 invite) */
        acceptGroupV4Invite: (inviteV4: InviteV4Data) => Promise<{status: number}>

        /** Возвращает объект с информацией о группе по коду приглашения */
        getInviteInfo(inviteCode: string): Promise<object>

        /** Архивирует чат и возвращает его новое состояние архивации */
        archiveChat(chatId: string): Promise<boolean>

        /** Закрепляет чат и возвращает его новое состояние закрепления */
        pinChat(chatId: string): Promise<boolean>

        /** Открепляет чат и возвращает его новое состояние закрепления */
        unpinChat(chatId: string): Promise<boolean>

        /** Создаёт новую группу */
        createGroup(title: string, participants?: string | Contact | Contact[] | string[], options?: CreateGroupOptions): Promise<CreateGroupResult|string>

        /** Создаёт новый канал */
        createChannel(title: string, options?: CreateChannelOptions): Promise<CreateChannelResult | string>

        /** Удаляет созданный вами канал */
        deleteChannel(channelId: string): Promise<boolean>;

        /** Подписаться на канал */
        subscribeToChannel(channelId: string): Promise<boolean>

        /** Отписаться от канала */
        unsubscribeFromChannel(channelId: string, options?: UnsubscribeOptions): Promise<boolean>

        /**
         * Ищет каналы на основе критериев поиска. Примечания:
         * 1. Метод находит только каналы, на которые вы в данный момент не подписаны
         * 2. Если вы никогда не были подписаны на найденный канал
         * или вы отписались от него с {@link UnsubscribeOptions.deleteLocalModels} = 'true',
         * свойство lastMessage найденного канала будет 'null'
         */
        searchChannels(searchOptions: SearchChannelsOptions): Promise<Array<Channel> | []>

        /** Закрывает клиент */
        destroy(): Promise<void>

        /** Выходит из клиента, закрывая текущую сессию */
        logout(): Promise<void>

        /** Получает все заблокированные контакты аккаунта */
        getBlockedContacts(): Promise<Contact[]>

        /** Получает экземпляр чата или канала по ID */
        getChatById(chatId: string): Promise<Chat>

        /** Получает экземпляр {@link Channel} по коду приглашения */
        getChannelByInviteCode(inviteCode: string): Promise<Channel>

        /** Получает все текущие экземпляры чатов */
        getChats(): Promise<Chat[]>

        /** Получает все кэшированные экземпляры {@link Channel} */
        getChannels(): Promise<Channel[]>

        /** Получает экземпляр контакта по ID */
        getContactById(contactId: string): Promise<Contact>

        /** Получает сообщение по ID */
        getMessageById(messageId: string): Promise<Message>

        /** Получает экземпляры всех закреплённых сообщений в чате */
        getPinnedMessages(chatId: string): Promise<[Message]|[]>

        /** Получает все текущие экземпляры контактов */
        getContacts(): Promise<Contact[]>
        
        /** Получает код страны по WhatsApp ID. (154185968@c.us) => (1) */
        getCountryCode(number: string): Promise<string>

        /** Получает форматированный номер по WhatsApp ID. (12345678901@c.us) => (+1 (234) 5678-901) */
        getFormattedNumber(number: string): Promise<string>

        /** Получает все текущие метки (Labels) */
        getLabels(): Promise<Label[]>
        
        /** Получает все текущие рассылки (Broadcasts) */
        getBroadcasts(): Promise<Broadcast[]>
        
        /** Изменяет метки в чатах */
        addOrRemoveLabels(labelIds: Array<number|string>, chatIds: Array<string>): Promise<void>

        /** Получает экземпляр метки по ID */
        getLabelById(labelId: string): Promise<Label>

        /** Получает все метки, назначенные чату */
        getChatLabels(chatId: string): Promise<Label[]>

        /** Получает все чаты для определённой метки */
        getChatsByLabelId(labelId: string): Promise<Chat[]>

        /** Возвращает URL аватарки контакта, если настройки приватности это позволяют */
        getProfilePicUrl(contactId: string): Promise<string>

        /** Получает общие группы контакта с вами. Возвращает пустой массив, если общих групп нет. */
        getCommonGroups(contactId: string): Promise<ChatId[]>

        /** Получает текущее состояние подключения клиента */
        getState(): Promise<WAState>

        /** Возвращает версию WhatsApp Web, которая в данный момент используется */
        getWWebVersion(): Promise<string>

        /** Настраивает события и требования, запускает запрос аутентификации */
        initialize(): Promise<void>

        /** Проверяет, зарегистрирован ли указанный ID в WhatsApp */
        isRegisteredUser(contactId: string): Promise<boolean>

        /** Получает зарегистрированный WhatsApp ID для номера. Возвращает null, если номер не зарегистрирован в WhatsApp. */
        getNumberId(number: string): Promise<ContactId | null>

        /**
         * Заглушает этот чат навсегда, если не указана дата
         * @param chatId ID чата, который будет заглушен
         * @param unmuteDate Дата, когда чат будет разблокирован; оставьте пустым, чтобы заглушить навсегда
         */
        muteChat(chatId: string, unmuteDate?: Date): Promise<{ isMuted: boolean, muteExpiration: number }>

        /**
         * Запросить аутентификацию с помощью кода сопряжения вместо QR-кода
         * @param phoneNumber - Номер телефона в международном формате без символов (например, 12025550108 для США, 551155501234 для Бразилии)
         * @param showNotification - Показывать уведомление для сопряжения на телефоне. По умолчанию `true`
         * @param intervalMs - Интервал в миллисекундах, через который генерируется код сопряжения (по умолчанию 3 минуты). По умолчанию `180000`
         * @returns {Promise<string>} - Возвращает код сопряжения в формате "ABCDEFGH"
         */
        requestPairingCode(phoneNumber: string, showNotification?: boolean, intervalMs?: number): Promise<string>

        /** Принудительно сбрасывает состояние подключения клиента */
        resetState(): Promise<void>

        /** Отправляет сообщение в указанный чат (по chatId) */
        sendMessage(chatId: string, content: MessageContent, options?: MessageSendOptions): Promise<Message>

        /** Отправляет приглашение пользователю стать администратором канала */
        sendChannelAdminInvite(chatId: string, channelId: string, options?: { comment?: string }): Promise<boolean>
        
        /** Поиск сообщений */
        searchMessages(query: string, options?: { chatId?: string, page?: number, limit?: number }): Promise<Message[]>

        /** Отмечает клиента как онлайн */
        sendPresenceAvailable(): Promise<void>

        /** Отмечает клиента как офлайн */
        sendPresenceUnavailable(): Promise<void>

        /** Отметить как просмотренное в чате */
        sendSeen(chatId: string): Promise<boolean>

        /** Отметить чат как непрочитанный */
        markChatUnread(chatId: string): Promise<void>

        /** 
         * Устанавливает сообщение статуса текущего пользователя
         * @param status Новый текст статуса
         */
        setStatus(status: string): Promise<void>

        /** 
         * Устанавливает отображаемое имя текущего пользователя
         * @param displayName Новое отображаемое имя
         */
        setDisplayName(displayName: string): Promise<boolean>
        
        /**
         * Изменяет автозагрузку аудиофайлов
         * @param flag true/false вкл/выкл
         */
        setAutoDownloadAudio(flag: boolean): Promise<void>
        /**
         * Changes the autoload Documents
         * @param flag true/false вкл/выкл
         */
        setAutoDownloadDocuments(flag: boolean): Promise<void>
        /**
         * Changes the autoload Photos
         * @param flag true/false вкл/выкл
         */
        setAutoDownloadPhotos(flag: boolean): Promise<void>
        /**
         * Изменяет автозагрузку видеозаписей
         * @param flag true/false вкл/выкл
         */
        setAutoDownloadVideos(flag: boolean): Promise<void>

        /**
         * Изменение настройки фоновой синхронизации.
         * ПРИМЕЧАНИЕ: это действие вступит в силу после перезапуска клиента.
         * @param flag true/false вкл/выкл
         */
        setBackgroundSync(flag: boolean): Promise<void>

        /**
         * Получает количество устройств пользователя по ID
         * Каждое подключение WaWeb считается одним устройством, а телефон (если есть) считается одним
         * Таким образом, для обычного пользователя с одним подключением WaWeb должно возвращать "2"
         * @param {string} contactId
         */
        getContactDeviceCount(userId: string): Promise<number>
        
        /** Синхронизирует историю переписки чата */
        syncHistory(chatId: string): Promise<boolean>

        /** Сохранить новый контакт в телефонной книге пользователя или отредактировать существующий */
        saveOrEditAddressbookContact(phoneNumber: string, firstName: string, lastName: string, syncToAddressbook?: boolean): Promise<void>

        /**
         * Добавить или отредактировать заметку клиента
         * @see https://faq.whatsapp.com/1433099287594476
         */
        addOrEditCustomerNote(userId: string, note: string): Promise<void>

        /**
         * Получить заметку клиента
         * @see https://faq.whatsapp.com/1433099287594476
         */
        getCustomerNote(userId: string): Promise<{
            chatId: string;
            content: string;
            createdAt: number;
            id: string;
            modifiedAt: number;
            type: string;
        }>

        /** Удаляет контакт из адресной книги пользователя */
        deleteAddressbookContact(honeNumber: string): Promise<void>

        /** Получить Contact lid и телефон */
        getContactLidAndPhone(userIds: string[]): Promise<{ lid: string; pn: string }[]>
        
        /** Изменяет и возвращает состояние архивации чата */
        unarchiveChat(chatId: string): Promise<boolean>

        /** Включает звук в чате */
        unmuteChat(chatId: string): Promise<{ isMuted: boolean, muteExpiration: number }>

        /** Устанавливает аватарку текущего пользователя */
        setProfilePicture(media: MessageMedia): Promise<boolean>

        /** Удаляет аватарку текущего пользователя */
        deleteProfilePicture(): Promise<boolean>

        /** Генерирует ссылку на звонок в WhatsApp (видео или голосовой) */
        createCallLink(startTime: Date, callType: string): Promise<string>

        /**
         * Отправляет ответ на сообщение о запланированном событии, указывая будет ли пользователь присутствовать на событии или нет
         * @param response Код ответа на сообщение о событии. Доступные значения: `0` для NONE (удаляет предыдущий ответ) | `1` для GOING | `2` для NOT GOING | `3` для MAYBE
         * @param eventMessageId ID сообщения события
         */
        sendResponseToScheduledEvent(response: number, eventMessageId: string): Promise<boolean>

        /** Получает массив запросов на членство */
        getGroupMembershipRequests(groupId: string): Promise<Array<GroupMembershipRequest>>

        /** Одобряет запросы на членство, если таковые имеются */
        approveGroupMembershipRequests(groupId: string, options: MembershipRequestActionOptions): Promise<Array<MembershipRequestActionResult>>;

        /** Отклоняет запросы на членство, если такие имеются */
        rejectGroupMembershipRequests(groupId: string, options: MembershipRequestActionOptions): Promise<Array<MembershipRequestActionResult>>;
        
        /**
         * Передаёт право собственности на канал другому пользователю.
         * Примечание: пользователь, которому вы передаёте канал, должен быть администратором канала.
         */
        transferChannelOwnership(channelId: string, newOwnerId: string, options?: TransferChannelOwnershipOptions): Promise<boolean>;

        /** Получает голоса опроса */
        getPollVotes(messageId: string): Promise<PollVote[]>

        /** Общее событие */
        on(event: string, listener: (...args: any) => void): this

        /** Генерируется при ошибке при попытке восстановить существующую сессию */
        on(event: 'auth_failure', listener: (message: string) => void): this

        /** Генерируется при успешной аутентификации */
        on(event: 'authenticated', listener: (
            /** 
             * Object containing session information, when using LegacySessionAuth. Can be used to restore the session
             */
            session?: ClientSession
        ) => void): this

        /** 
         * Генерируется при изменении уровня заряда подключенного устройства
         * @deprecated 
         */
        on(event: 'change_battery', listener: (batteryInfo: BatteryInfo) => void): this

        /** Генерируется при изменении состояния подключения */
        on(event: 'change_state', listener: (
            /** новое состояние подключения */
            state: WAState
        ) => void): this

        /** Генерируется при отключении клиента */
        on(event: 'disconnected', listener: (
            /** причина, вызвавшая отключение */
            reason: WAState | "LOGOUT"
        ) => void): this

        /** Генерируется, когда пользователь присоединяется к чату через ссылку либо добавляется админом */
        on(event: 'group_join', listener: (
            /** GroupNotification с более подробной информацией о действии */
            notification: GroupNotification
        ) => void): this

        /** Генерируется, когда пользователь покидает чат или удаляется админом */
        on(event: 'group_leave', listener: (
            /** GroupNotification с более подробной информацией о действии */
            notification: GroupNotification
        ) => void): this

        /** Генерируется, когда текущий пользователь повышается до админа или понижается до обычного пользователя */
        on(event: 'group_admin_changed', listener: (
            /** GroupNotification с более подробной информацией о действии */
            notification: GroupNotification
        ) => void): this

        /**
         * Генерируется, когда какой-либо пользователь запросил вступление в группу
         * that has the membership approval mode turned on
         */
        on(event: 'group_membership_request', listener: (
            /** GroupNotification с более подробной информацией о действии */
            notification: GroupNotification
        ) => void): this

        /** Генерируется при обновлении настроек группы (тема, описание, фото) */
        on(event: 'group_update', listener: (
            /** GroupNotification с более подробной информацией о действии */
            notification: GroupNotification
        ) => void): this

        /** Генерируется, когда контакт или участник группы изменил номер телефона */
        on(event: 'contact_changed', listener: (
            /** Сообщение с дополнительной информацией о событии. */
            message: Message,
            /** Старый ID пользователя. */
            oldId : String,
            /** Новый ID пользователя. */
            newId : String,
            /** Указывает, изменил ли контакт или участник группы свой номер телефона. */
            isContact : Boolean
        ) => void): this

        /** Генерируется, когда для сообщения клиента было загружено медиа */
        on(event: 'media_uploaded', listener: (
            /** Сообщение, для которого было загружено медиа */
            message: Message
        ) => void): this

        /** Генерируется при получении нового сообщения */
        on(event: 'message', listener: (
            /** Сообщение, которое было получено */
            message: Message
        ) => void): this

        /** Генерируется при возникновении события ACK для сообщения */
        on(event: 'message_ack', listener: (
            /** Сообщение, на которое повлияло событие */
            message: Message,
            /** Новое значение ACK */
            ack: MessageAck
        ) => void): this
        
        /** Генерируется при редактировании сообщения */
        on(event: 'message_edit', listener: (
            /** Сообщение, на которое повлияло событие */
            message: Message,
            /** Новый текст сообщения */
            newBody: String,
            /** Предыдущий текст сообщения */
            prevBody: String
        ) => void): this
        
        /** Генерируется при изменении количества непрочитанных сообщений в чате */
        on(event: 'unread_count', listener: (
            /** Чат, на который повлияло изменение */
            chat: Chat
        ) => void): this

        /** Генерируется при создании нового сообщения, включая сообщения текущего пользователя */
        on(event: 'message_create', listener: (
            /** Сообщение, которое было создано */
            message: Message
        ) => void): this
        
        /** Генерируется при получении нового зашифрованного сообщения */
        on(event: 'message_ciphertext', listener: (
            /** Сообщение в зашифрованном виде */
            message: Message
        ) => void): this

        /** Генерируется, когда сообщение удаляется для всех участников чата */
        on(event: 'message_revoke_everyone', listener: (
            /** Сообщение, которое было отозвано, в его текущем состоянии. Оно не будет содержать данные оригинального сообщения */
            message: Message,
            /** Сообщение, которое было отозвано до удаления. 
             * Оно будет содержать данные оригинального сообщения. 
             * Обратите внимание: в силу способа захвата данных этот параметр может быть неопределён. */
            revoked_msg?: Message | null
        ) => void): this

        /** Генерируется, когда сообщение удаляется текущим пользователем */
        on(event: 'message_revoke_me', listener: (
            /** Сообщение, которое было отозвано */
            message: Message
        ) => void): this

        /** Генерируется при отправке, получении, обновлении или удалении реакции */
        on(event: 'message_reaction', listener: (
            /** Объект реакции */
            reaction: Reaction
        ) => void): this

        /** Генерируется, когда чат удаляется */
        on(event: 'chat_removed', listener: (
            /** Чат, который был удалён */
            chat: Chat
        ) => void): this

        /** Генерируется при архивировании или разархивировании чата */
        on(event: 'chat_archived', listener: (
            /** Чат, который был архивирован/разархивирован */
            chat: Chat,
            /** Текущее состояние чата */
            currState: boolean,
            /** Предыдущее состояние чата */
            prevState: boolean
        ) => void): this

        /** Генерируется при появлении загрузочного экрана */
        on(event: 'loading_screen', listener: (percent: string, message: string) => void): this

        /** Генерируется при получении QR-кода */
        on(event: 'qr', listener: (
            /** qr-код в виде строки
             *  @example ```1@9Q8tWf6bnezr8uVGwVCluyRuBOJ3tIglimzI5dHB0vQW2m4DQ0GMlCGf,f1/vGcW4Z3vBa1eDNl3tOjWqLL5DpYTI84DMVkYnQE8=,ZL7YnK2qdPN8vKo2ESxhOQ==``` */
            qr: string
        ) => void): this

        /** Генерируется при получении кода сопряжения номера телефона */
        on(event: 'code', listener: (
            /** Строка кода сопряжения
             *  @example `8W2WZ3TS` */
            code: string
        ) => void): this

        /** Генерируется при получении звонка */
        on(event: 'call', listener: (
            /** Звонок, который начался */
            call: Call
        ) => void): this

        /** Генерируется, когда клиент инициализирован и готов принимать сообщения */
        on(event: 'ready', listener: () => void): this

        /** Генерируется при успешном сохранении RemoteAuth-сессии во внешней базе данных */
        on(event: 'remote_session_saved', listener: () => void): this

        /**
         * Генерируется, когда опция опроса выбрана или снята,
         * shows a user's current selected option(s) on the poll
         */
        on(event: 'vote_update', listener: (
            vote: PollVote
        ) => void): this
    }

    /** Текущая информация о подключении */
    export interface ClientInfo {
        /** 
         * Текущий ID пользователя 
         * @deprecated Используйте .wid вместо этого 
         */
        me: ContactId
        /** Текущий ID пользователя */
        wid: ContactId
        /** 
         * Информация о телефоне, к которому подключён этот клиент. Недоступна в многоустройственном режиме. 
         * @deprecated 
         */
        phone: ClientInfoPhone
        /** Платформа, на которой работает телефон */
        platform: string
        /** Имя, настроенное для отображения в push-уведомлениях */
        pushname: string

        /** Получить текущий процент заряда и состояние зарядки подключённого устройства */
        getBatteryStatus: () => Promise<BatteryInfo>
    }

    /** 
     * Information about the phone this client is connected to 
     * @deprecated
     */
    export interface ClientInfoPhone {
        /** Версия WhatsApp, установленная на телефоне */
        wa_version: string
        /** Версия ОС, установленная на телефоне (iOS или Android) */
        os_version: string
        /** Производитель устройства */
        device_manufacturer: string
        /** Модель устройства */
        device_model: string
        /** Номер сборки ОС */
        os_build_number: string
    }

    /** Опции для инициализации клиента WhatsApp */
    export interface ClientOptions {
        /** Таймаут для селектора аутентификации в puppeteer
         * @default 0 */
        authTimeoutMs?: number,
        /** Опции запуска Puppeteer. Смотрите документацию: https://github.com/puppeteer/puppeteer/ */
        puppeteer?: puppeteer.PuppeteerNodeLaunchOptions & puppeteer.ConnectOptions
        /** Определяет, как сохранять и восстанавливать сессии. Будет использовать LegacySessionAuth, если options.session установлен. В противном случае будет использован NoAuth. */
        authStrategy?: AuthStrategy,
        /** Версия WhatsApp Web для использования. Используйте options.webVersionCache для настройки того, как получаетcя версия. */
        webVersion?: string,
        /** Определяет, как извлекать указанную в options.webVersion версию WhatsApp Web. */
        webVersionCache?: WebCacheOptions,
        /** Сколько раз QR-код должен обновляться перед окончательным прекращением попыток
		 * @default 0 (disabled) */
		qrMaxRetries?: number,
        /** 
         * @deprecated Этот параметр следует задавать непосредственно на LegacySessionAuth
         */
        restartOnAuthFail?: boolean
        /** 
         * @deprecated Только для обратной совместимости. Рекомендуется использовать LocalAuth или явно установить authStrategy в LegacySessionAuth.  
         */
        session?: ClientSession
        /** Если обнаружена другая сессия WhatsApp Web (в другом браузере), перехватите сессию в текущем браузере
         * @default false */
        takeoverOnConflict?: boolean,
        /** Сколько времени ждать перед перехватом сессии
         * @default 0 */
        takeoverTimeoutMs?: number,
        /** User agent, используемый в puppeteer.
         * @default 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/72.0.3626.109 Safari/537.36' */
        userAgent?: string
        /** Путь к ffmpeg, используемый при форматировании видео в webp при отправке стикеров 
         * @default 'ffmpeg' */
        ffmpegPath?: string,
        /** Включает обход политики Content-Security-Policy странице
         * @default false */
        bypassCSP?: boolean,
        /** Устанавливает имя текущего подключенного устройства, например: 'TEST' */
        deviceName?: string,
        /**
         * Устанавливает название браузера для текущего подключённого устройства, например: 'Firefox'.
         * Допустимые значения: 'Chrome' | 'Firefox' | 'IE' | 'Opera' | 'Safari' | 'Edge'
         */
        browserName?: string,
        /** Объект с требованиями для прокси-аутентификации @default: undefined */
        proxyAuthentication?: {username: string, password: string} | undefined
        /** Конфигурация сопряжения по номеру телефона. См. функцию requestPairingCode в Client. 
         * @default
         * {
         *   phoneNumber: "",
         *   showNotification: true,
         *   intervalMs: 180000,
         * }
        */
        pairWithPhoneNumber?: {phoneNumber: string, showNotification?: boolean, intervalMs?: number}
    }

    export interface LocalWebCacheOptions {
        type: 'local',
        path?: string,
        strict?: boolean
    }

    export interface RemoteWebCacheOptions {
        type: 'remote',
        remotePath: string,
        strict?: boolean
    }

    export interface NoWebCacheOptions {
        type: 'none'
    }

    export type WebCacheOptions = NoWebCacheOptions | LocalWebCacheOptions | RemoteWebCacheOptions;

    /**
     * Базовый класс, от которого наследуются все стратегии аутентификации
     */
    export abstract class AuthStrategy {
        setup: (client: Client) => void;
        beforeBrowserInitialized: () => Promise<void>;
        afterBrowserInitialized: () => Promise<void>;
        onAuthenticationNeeded: () => Promise<{
            failed?: boolean; 
            restart?: boolean; 
            failureEventPayload?: any
        }>;
        getAuthEventPayload: () => Promise<any>;
        afterAuthReady: () => Promise<void>;
        disconnect: () => Promise<void>;
        destroy: () => Promise<void>;
        logout: () => Promise<void>;
    }

    /**
     * Нет функциональности восстановления сессии
     * Требуется аутентификация через QR-код при каждом запуске
     */
    export class NoAuth extends AuthStrategy {}

    /**
     * Локальная аутентификация на основе каталога
     */
    export class LocalAuth extends AuthStrategy {
        public clientId?: string;
        public dataPath?: string;
        constructor(options?: {
            clientId?: string,
            dataPath?: string,
            rmMaxRetries?: number
        })
    }
    
    /**
     * Удалённая аутентификация
     */
     export class RemoteAuth extends AuthStrategy {
        public clientId?: string;
        public dataPath?: string;
        constructor(options?: {
            store: Store,
            clientId?: string,
            dataPath?: string,
            backupSyncIntervalMs: number,
            rmMaxRetries?: number
        })
    }

    /** 
     * Интерфейс удалённого хранилища
     */
    export interface Store {
        sessionExists: (options: { session: string }) => Promise<boolean> | boolean,
        delete: (options: { session: string }) => Promise<any> | any,
        save: (options: { session: string }) => Promise<any> | any,
        extract: (options: { session: string, path: string }) => Promise<any> | any,
    }

    /**
     * Устаревшая стратегия аутентификации (LegacySessionAuth)
     * Не совместима с мультиустройственными аккаунтами.
     */
     export class LegacySessionAuth extends AuthStrategy {
        constructor(options?: {
            session?: ClientSession,
            restartOnAuthFail?: boolean,
        })
    }

    /** 
     * Представляет сессию клиента WhatsApp
     */
    export interface ClientSession {
        WABrowserId: string,
        WASecretBundle: string,
        WAToken1: string,
        WAToken2: string,
    }

    /** 
     * @deprecated
     */
    export interface BatteryInfo {
        /** Текущий процент заряда */
        battery: number,
        /** Показывает, подключен ли телефон к зарядному устройству (true) или нет (false) */
        plugged: boolean,
    }

    /** Объект с опциями для создания группы */
    export interface CreateGroupOptions {
        /**
         * Количество секунд до исчезновения сообщений в группе.
         * Не будет иметь эффекта, если группа создаётся только с вами.
         * @default 0
         */
        messageTimer?: number
        /**
         * ID родительской группы сообщества, к которой будет привязана создаваемая группа.
         * Не будет иметь эффекта, если группа создаётся только с вами.
         */
        parentGroupId?: string
        /** Если true, inviteV4 будет отправлен тем участникам,
         * которые ограничили автоматическое добавление других в группы;
         * в противном случае inviteV4 не будет отправлен
         * @default true
         */
        autoSendInviteV4?: boolean,
        /**
         * Комментарий, добавляемый к inviteV4 (по умолчанию пустая строка)
         * @default ''
         */
        comment?: string
        /** Если true, только админы могут добавлять участников в группу (по умолчанию false)
         * @default false
         */
        memberAddMode?: boolean,
        /** Если true, админы группы будут обязаны одобрять любого, кто желает присоединиться к группе (по умолчанию false)
         * @default false
         */
        membershipApprovalMode?: boolean,
        /** Если true, только админы могут изменять информацию группы (по умолчанию true)
         * @default true
         */
        isRestrict?: boolean,
        /** Если true, только админы могут отправлять сообщения (по умолчанию false)
         * @default false
         */
        isAnnounce?: boolean,
    }

    /** Объект с результатом выполнения метода createGroup */
    export interface CreateGroupResult {
        /** Название группы */
        title: string;
        /** Объект, содержащий ID вновь созданной группы */
        gid: ChatId;
        /** Объект, содержащий результат для каждого добавленного в группу участника */
        participants: {
            [participantId: string]: {
                statusCode: number,
                message: string,
                isGroupCreator: boolean,
                isInviteV4Sent: boolean
            };
        };
    }

    /** Объект, содержащий опции для создания канала */
    export interface CreateChannelOptions {
        /** Описание канала */
        description?: string,
        /** Аватар канала */
        picture?: MessageMedia
    }

    /** Объект, содержащий результат выполнения метода createChannel */
    export interface CreateChannelResult {
        /** Название канала */
        title: string,
        /** Объект, содержащий ID созданного канала */
        nid: ChatId,
        /** Ссылка приглашения в канал, начинается с 'https://whatsapp.com/channel/' */
        inviteLink: string,
        /** Метка времени, когда канал был создан */
        createdAtTs: number
    }

    /** Опции для отписки от канала */
    export interface UnsubscribeOptions {
        /**
         * Если true, после отписки канал будет полностью удалён из коллекции каналов,
         * создавая впечатление, что текущий пользователь никогда не взаимодействовал с ним.
         * В противном случае будет удалён только из списка подписок текущего пользователя,
         * а тип членства для этого канала будет установлен в GUEST.
         */
        deleteLocalModels?: boolean
    }

    /** Options for searching for channels */
    export interface SearchChannelsOptions {
        searchText?: string;
        countryCodes?: string[];
        skipSubscribedNewsletters?: boolean;
        view?: number;
        limit?: number;
    }

    export interface GroupNotification {
        /** ContactId пользователя, который сгенерировал уведомление группы */
        author: string,
        /** Дополнительный контент */
        body: string,
        /** ID чата, для которого было отправлено уведомление */
        chatId: string,
        /** ID, представляющий уведомление группы
         *  @todo создать более специфичный тип для объекта id */
        id: object,
        /** ID контактов пользователей, на которых повлияло уведомление */
        recipientIds: string[],
        /** Unix-время создания уведомления */
        timestamp: number,
        /** Тип уведомления группы */
        type: GroupNotificationTypes,

        /** Возвращает чат, в котором было отправлено уведомление */
        getChat: () => Promise<Chat>,
        /** Возвращает контакт, который сгенерировал уведомление */
        getContact: () => Promise<Contact>,
        /** Возвращает контакты, на которых повлияло уведомление */
        getRecipients: () => Promise<Contact[]>,
        /** Отправляет сообщение в тот же чат, в котором было сгенерировано уведомление */
        reply: (content: MessageContent, options?: MessageSendOptions) => Promise<Message>,

    }
    
    /** URL WhatsApp Web */
    export const WhatsWebURL: string

    /** Опции клиента по умолчанию */
    export const DefaultOptions: ClientOptions

    /** Типы чата */
    export enum ChatTypes {
        SOLO = 'solo',
        GROUP = 'group',
        UNKNOWN = 'unknown',
    }

    /** События, которые может генерировать клиент */
    export enum Events {
        AUTHENTICATED = 'authenticated',
        AUTHENTICATION_FAILURE = 'auth_failure',
        READY = 'ready',
        MESSAGE_RECEIVED = 'message',
        MESSAGE_CIPHERTEXT = 'message_ciphertext',
        MESSAGE_CREATE = 'message_create',
        MESSAGE_REVOKED_EVERYONE = 'message_revoke_everyone',
        MESSAGE_REVOKED_ME = 'message_revoke_me',
        MESSAGE_ACK = 'message_ack',
        MESSAGE_EDIT = 'message_edit',
        MEDIA_UPLOADED = 'media_uploaded',
        CONTACT_CHANGED = 'contact_changed',
        GROUP_JOIN = 'group_join',
        GROUP_LEAVE = 'group_leave',
        GROUP_ADMIN_CHANGED = 'group_admin_changed',
        GROUP_MEMBERSHIP_REQUEST = 'group_membership_request',
        GROUP_UPDATE = 'group_update',
        QR_RECEIVED = 'qr',
        CODE_RECEIVED = 'code',
        LOADING_SCREEN = 'loading_screen',
        DISCONNECTED = 'disconnected',
        STATE_CHANGED = 'change_state',
        BATTERY_CHANGED = 'change_battery',
        REMOTE_SESSION_SAVED = 'remote_session_saved',
        INCOMING_CALL = 'call',
        VOTE_UPDATE = 'vote_update',
    }

    /** Типы уведомлений группы */
    export enum GroupNotificationTypes {
        ADD = 'add',
        INVITE = 'invite',
        REMOVE = 'remove',
        LEAVE = 'leave',
        PROMOTE = 'promote',
        DEMOTE = 'demote',
        SUBJECT = 'subject',
        DESCRIPTION = 'description',
        PICTURE = 'picture',
        ANNOUNCE = 'announce',
        RESTRICT = 'restrict',
    }

    /** Подтверждения сообщений (ACK) */
    export enum MessageAck {
        ACK_ERROR = -1,
        ACK_PENDING = 0,
        ACK_SERVER = 1,
        ACK_DEVICE = 2,
        ACK_READ = 3,
        ACK_PLAYED = 4,
    }

    /** Типы сообщений */
    export enum MessageTypes {
        TEXT = 'chat',
        AUDIO = 'audio',
        VOICE = 'ptt',
        IMAGE = 'image',
        ALBUM = 'album',
        VIDEO = 'video',
        DOCUMENT = 'document',
        STICKER = 'sticker',
        LOCATION = 'location',
        CONTACT_CARD = 'vcard',
        CONTACT_CARD_MULTI = 'multi_vcard',
        REVOKED = 'revoked',
        ORDER = 'order',
        PRODUCT = 'product',
        PAYMENT = 'payment',
        UNKNOWN = 'unknown',
        GROUP_INVITE = 'groups_v4_invite',
        LIST = 'list',
        LIST_RESPONSE = 'list_response',
        BUTTONS_RESPONSE = 'buttons_response',
        BROADCAST_NOTIFICATION = 'broadcast_notification',
        CALL_LOG = 'call_log',
        CIPHERTEXT = 'ciphertext',
        DEBUG = 'debug',
        E2E_NOTIFICATION = 'e2e_notification',
        GP2 = 'gp2',
        GROUP_NOTIFICATION = 'group_notification',
        HSM = 'hsm',
        INTERACTIVE = 'interactive',
        NATIVE_FLOW = 'native_flow',
        NOTIFICATION = 'notification',
        NOTIFICATION_TEMPLATE = 'notification_template',
        OVERSIZED = 'oversized',
        PROTOCOL = 'protocol',
        REACTION = 'reaction',
        TEMPLATE_BUTTON_REPLY = 'template_button_reply',
        POLL_CREATION = 'poll_creation',
        SCHEDULED_EVENT_CREATION = 'scheduled_event_creation',
    }

    /** Статусы клиента */
    export enum Status {
        INITIALIZING = 0,
        AUTHENTICATING = 1,
        READY = 3,
    }

    /** Состояние WhatsApp */
    export enum WAState {
        CONFLICT = 'CONFLICT',
        CONNECTED = 'CONNECTED',
        DEPRECATED_VERSION = 'DEPRECATED_VERSION',
        OPENING = 'OPENING',
        PAIRING = 'PAIRING',
        PROXYBLOCK = 'PROXYBLOCK',
        SMB_TOS_BLOCK = 'SMB_TOS_BLOCK',
        TIMEOUT = 'TIMEOUT',
        TOS_BLOCK = 'TOS_BLOCK',
        UNLAUNCHED = 'UNLAUNCHED',
        UNPAIRED = 'UNPAIRED',
        UNPAIRED_IDLE = 'UNPAIRED_IDLE',
    }

    export type MessageInfo = {
        delivery: Array<{id: ContactId, t: number}>,
        deliveryRemaining: number,
        played: Array<{id: ContactId, t: number}>,
        playedRemaining: number,
        read: Array<{id: ContactId, t: number}>,
        readRemaining: number
    }

    export type InviteV4Data = {
        inviteCode: string,
        inviteCodeExp: number,
        groupId: string,
        groupName?: string,
        fromId: string,
        toId: string
    }

    /**
     * Представляет сообщение на WhatsApp
     * 
     * @example
     * {
     *   mediaKey: undefined,
     *   id: {
     *     fromMe: false,
     *     remote: `554199999999@c.us`,
     *     id: '1234567890ABCDEFGHIJ',
     *     _serialized: `false_554199999999@c.us_1234567890ABCDEFGHIJ`
     *   },
     *   ack: -1,
     *   hasMedia: false,
     *   body: 'Hello!',
     *   type: 'chat',
     *   timestamp: 1591482682,
     *   from: `554199999999@c.us`,
     *   to: `554188888888@c.us`,
     *   author: undefined,
     *   isForwarded: false,
     *   broadcast: false,
     *   fromMe: false,
     *   hasQuotedMsg: false,
     *   hasReaction: false,
     *   location: undefined,
     *   mentionedIds: []
     * }
     */
    export interface Message {
        /** Статус ACK для сообщения */
        ack: MessageAck,
        /** Если сообщение было отправлено в группу, это поле будет содержать пользователя, который отправил сообщение. */
        author?: string,
        /** Строка, определяющая тип устройства, с которого было отправлено сообщение */
        deviceType: string,
        /** Содержимое сообщения */
        body: string,
        /** Указывает, является ли сообщение рассылкой */
        broadcast: boolean,
        /** Указывает, является ли сообщение обновлением статуса */
        isStatus: boolean,
        /** Указывает, является ли сообщение GIF */
        isGif: boolean,
        /** Указывает, исчезнет ли сообщение после истечения срока */
        isEphemeral: boolean,
        /** ID чата, в который было отправлено сообщение (за исключением случаев, когда сообщение отправил текущий пользователь) */
        from: string,
        /** Указывает, было ли сообщение отправлено текущим пользователем */
        fromMe: boolean,
        /** Показывает, доступно ли для скачивания медиа в сообщении */
        hasMedia: boolean,
        /** Указывает, отправлено ли сообщение как ответ на другое */
        hasQuotedMsg: boolean,
        /** Указывает, есть ли реакции на сообщение */
        hasReaction: boolean,
        /** Длительность сообщения в секундах */
        duration: string,
        /** ID, представляющий сообщение */
        id: MessageId,
        /** Указывает, было ли сообщение переслано */
        isForwarded: boolean,
        /**
         * Показывает, сколько раз сообщение было переслано.
         * Максимальное значение — 127.
         */
        forwardingScore: number,
        /** Указывает, было ли сообщение отмечено как избранное */
        isStarred: boolean,
        /** Информация о местоположении в сообщении, если тип сообщения — "location" */
        location: Location,
        /** Список vCard, содержащихся в сообщении */
        vCards: string[],
        /** Информация об invite v4 */
        inviteV4?: InviteV4Data,
        /** MediaKey, представляющий ID стикера */
        mediaKey?: string,
        /** Упоминания в тексте сообщения */
        mentionedIds: string[],
        /** Указывает, есть ли групповые упоминания в тексте сообщения */
        groupMentions: {
            groupSubject: string;
            groupJid: string;
        }[],
        /** Unix-время создания сообщения */
        timestamp: number,
        /**
         * ID получателя сообщения.
         * Если сообщение отправлено текущим пользователем, это будет ID чата, в который отправляется сообщение.
         * Если сообщение отправлено другим пользователем, это будет ID текущего пользователя.
         */
        to: string,
        /** Тип сообщения */
        type: MessageTypes,
        /** Ссылки, содержащиеся в сообщении */
        links: Array<{
            link: string,
            isSuspicious: boolean
        }>,
        /** ID заказа */
        orderId: string,
        /** Заголовок */
        title?: string,
        /** Описание */
        description?: string,
        /** JID владельца бизнеса */
        businessOwnerJid?: string,
        /** JID продукта */
        productId?: string,
        /** Время последнего редактирования */
        latestEditSenderTimestampMs?: number,
        /** Автор последнего редактирования */
        latestEditMsgKey?: MessageId,
        /**
         * Ключ протокольного сообщения.
         * Может быть использован для получения ID оригинального сообщения, которое было отозвано.
         */
        protocolMessageKey?: MessageId,
        /** Кнопки сообщения */
        dynamicReplyButtons?: object,
        /** ID выбранной кнопки */
        selectedButtonId?: string,
        /** ID выбранной строки списка */
        selectedRowId?: string,
        /** Возвращает сообщение в сыром формате */
        rawData: object,
        pollName: string,
        /** Доступные варианты голосования в опросе */
        pollOptions: string[],
        /** False — для опроса с одним вариантом, true — для опроса с несколькими вариантами */
        allowMultipleAnswers: boolean,
        /** Время начала события в формате timestamp (10 цифр) */
        eventStartTime: number,
        /** Время окончания события в формате timestamp (10 цифр) */
        eventEndTime?: number,
        /** Описание события */
        eventDescription?: string,
        /** Местоположение события */
        eventLocation?: {
            degreesLatitude: number;
            degreesLongitude: number;
            name: string;
        },
        /** Ссылка на звонок в WhatsApp (видео или голосовой) */
        eventJoinLink?: string,
        /** Указывает, должно ли событие быть отправлено как уже отмененное */
        isEventCaneled: boolean,
        /** Секрет сообщения, может быть использован как идентификатор события */
        messageSecret?: Array<number>,
        /* 
        * Обновляет данные этого объекта Message на месте, подгружая последние значения из WhatsApp Web.
        * Заметьте, сообщение должно быть в кэше веб-приложения, иначе метод вернёт null.
        */
        reload: () => Promise<Message>,
        /** Принять Group V4 Invite, содержащийся в сообщении */
        acceptGroupV4Invite: () => Promise<{status: number}>,
        /** Удаляет сообщение из чата */
        delete: (everyone?: boolean, clearMedia?: boolean) => Promise<void>,
        /** Загружает и возвращает медиа, прикреплённое к сообщению */
        downloadMedia: () => Promise<MessageMedia>,
        /** Возвращает чат, в котором было отправлено сообщение */
        getChat: () => Promise<Chat>,
        /** Возвращает контакт, от которого было отправлено сообщение */
        getContact: () => Promise<Contact>,
        /** Возвращает контакты, упомянутые в этом сообщении */
        getMentions: () => Promise<Contact[]>,
        /** Возвращает группы, упомянутые в этом сообщении */
        getGroupMentions: () => Promise<GroupChat[]|[]>,
        /** Возвращает процитированное сообщение, если оно есть */
        getQuotedMessage: () => Promise<Message>,
        /** 
         * Отправляет сообщение в ответ на это сообщение.
         * Если указан chatId, сообщение будет отправлено в указанный чат.
         * В противном случае оно будет отправлено в тот же чат, что и исходное сообщение.
         */
        reply: (content: MessageContent, chatId?: string, options?: MessageSendOptions) => Promise<Message>,
        /** Поставить реакцию на сообщение с помощью эмодзи */
        react: (reaction: string) => Promise<void>,
        /** 
         * Переслать это сообщение в другой чат (в котором вы ранее переписывались, иначе произойдёт ошибка)
         */
        forward: (chat: Chat | string) => Promise<void>,
        /** Отметить сообщение как избранное */
        star: () => Promise<void>,
        /** Убрать отметку избранного с сообщения */
        unstar: () => Promise<void>,
        /** Закрепляет сообщение (админы группы могут закреплять сообщения всех участников) */
        pin: (duration: number) => Promise<boolean>,
        /** Открепляет сообщение (админы группы могут откреплять сообщения всех участников) */
        unpin: () => Promise<boolean>,
        /** Получить информацию о статусе доставки сообщения */
        getInfo: () => Promise<MessageInfo | null>,
        /**
         * Получает заказ, связанный с данным сообщением
         */
        getOrder: () => Promise<Order>,
        /**
         * Получает платёжные данные, связанные с данным сообщением
         */
        getPayment: () => Promise<Payment>,
        /**
         * Получает голоса опроса, связанные с данным сообщением
         */
        getPollVotes: () => Promise<PollVote[]>,
        /**
         * Получает реакции, связанные с данным сообщением
         */
        getReactions: () => Promise<ReactionList[]>,
        /** Редактирует текущее сообщение */
        edit: (content: MessageContent, options?: MessageEditOptions) => Promise<Message | null>,
        /**
         * Редактирует текущее сообщение ScheduledEvent.
         * После отмены события оно не может быть отредактировано.
         */
        editScheduledEvent: (editedEventObject: Event) => Promise<Message | null>,
        /**
         * Отправляет голоса на сообщение-опрос
         */
        vote: (selectedOptions: Array<string>) => Promise<void>,
    }

    /** ID, представляющий сообщение */
    export interface MessageId {
        fromMe: boolean,
        remote: string,
        id: string,
        _serialized: string,
    }

    /** Опции для отправки местоположения */
    export interface LocationSendOptions {
        /** Название местоположения */
        name?: string;
        /** Адрес места */
        address?: string;
        /** URL-адрес, отображаемый в сообщении о местоположении */
        url?: string;
    }

    /** Информация о местоположении */
    export class Location {
        latitude: string;
        longitude: string;
        name?: string;
        address?: string;
        url?: string;
        description?: string;
        
        constructor(latitude: number, longitude: number, options?: LocationSendOptions)
    }

    /** Опции для отправки опроса */
    export interface PollSendOptions {
        /** False — для опроса с одним вариантом, true — для опроса с несколькими вариантами (по умолчанию false) */
        allowMultipleAnswers?: boolean,
        /**
         * Пользовательский секрет сообщения, может быть использован как ID опроса.
         * @note Должен быть уникальным вектором длиной 32
         */
        messageSecret: Array<number>|undefined
    }

    /** Представляет опрос в WhatsApp */
    export class Poll {
        pollName: string
        pollOptions: Array<{
            name: string,
            localId: number
        }>
        options: PollSendOptions

        constructor(pollName: string, pollOptions: Array<string>, options?: PollSendOptions)
    }

    /** Опции отправки запланированного события */
    export interface ScheduledEventSendOptions {
        /** Описание запланированного события */
        description?: string,
        /** Время окончания события */
        endTime?: Date,
        /** Местоположение события */
        location?: string,
        /** Тип создаваемой ссылки на звонок в WhatsApp: `video` | `voice` | `none` */
        callType?: string,
        /**
         * Указывает, должно ли запланированное событие быть отправлено как уже отмененное
         * @default false
         */
        isEventCanceled?: boolean
        /**
         * Пользовательский секрет сообщения, может быть использован как ID события
         * @note Должен быть уникальным вектором длиной 32
         */
        messageSecret: Array<number>|undefined
    }

    /** Представляет запланированное событие в WhatsApp */
    export class ScheduledEvent {
        name: string
        startTimeTs: number
        eventSendOptions: {
            description?: string;
            endTimeTs?: number;
            location?: string;
            callType?: string;
            isEventCanceled?: boolean;
            messageSecret?: string;
        };

        constructor(name: string, startTime: Date, options?: ScheduledEventSendOptions)
    }

    /** Представляет голос в опросе на WhatsApp */
    export interface PollVote {
        /** Пользователь, который проголосовал */
        voter: string;

        /**
         * Выбранные опции опроса.
         * Если это пустой массив, пользователь не выбрал ни одной опции оз опроса — может быть, он снял все выбранные опции
         */
        selectedOptions: SelectedPollOption[];

        /** Временная метка, когда опция была выбрана или снята */
        interractedAtTs: number;

        /** Сообщение, создавшее опрос, связанное с этим голосом */
        parentMessage: Message;
    }

    /** Структура выбранной опции опроса */
    export interface SelectedPollOption {
        /** Локальный ID выбранной опции */
        id: number;

        /** Название опции */
        name: string;
    }

    export interface Label {
        /** Название метки */
        name: string,
        /** ID метки */
        id: string,
        /** Цвет, присвоенный метке */
        hexColor: string,

        /** Получить все чаты, которым назначена эта метка */
        getChats: () => Promise<Chat[]>
    }

    export interface Broadcast {
        /** ID объекта чата */
        id: {
            server: string,
            user: string,
            _serialized: string
        },
        /** Unix-время последней истории */
        timestamp: number,
        /** Количество доступных статусов */
        totalCount: number,
        /** Количество непросмотренных */
        unreadCount: number,
        /** Unix timestamp of last story */
        msgs: Message[],

        /** Возвращает чат владельца истории */
        getChat: () => Promise<Chat>,
        /** Возвращает контакт владельца истории */
        getContact: () => Promise<Contact>,
    }

    /** Опции для отправки сообщения */
    export interface MessageSendOptions {
        /** Показывать превью ссылок. Не влияет на мультиустройственные аккаунты. */
        linkPreview?: boolean
        /** Отправлять аудио как голосовое сообщение с сгенерированным вейвформом */
        sendAudioAsVoice?: boolean
        /** Отправлять видео как GIF */
        sendVideoAsGif?: boolean
        /** Отправлять медиа как стикер */
        sendMediaAsSticker?: boolean
        /** Отправлять медиа как документ */
        sendMediaAsDocument?: boolean
        /** Отправлять медиа в HD-качестве */
        sendMediaAsHd?: boolean
        /** Отправлять фото/видео как одноразовое сообщение */
        isViewOnce?: boolean
        /** Автоматически парсить vCard и отправлять их как контакты */
        parseVCards?: boolean
        /** Подпись для изображения или видео */
        caption?: string
        /** ID сообщения, которое цитируется (или на которое отвечают) */
        quotedMessageId?: string
        /** ID пользователей для упоминания в сообщении */
        mentions?: string[]
        /** Массив объектов, отвечающих за групповые упоминания */
        groupMentions?: {
            /** Название группы для упоминания (может быть произвольным) */
            subject: string,
            /** ID группы, например: 'XXXXXXXXXX@g.us' */
            id: string
        }[]
        /** Отправлять статус 'seen' */
        sendSeen?: boolean
        /** WID бота при упоминании бота (например, @Meta AI) */
        invokedBotWid?: string
        /** Отправляемое медиа */
        media?: MessageMedia
        /** Дополнительные опции */
        extra?: any
        /** Название стикера, если sendMediaAsSticker = true */
        stickerName?: string
        /** Автор стикера, если sendMediaAsSticker = true */
        stickerAuthor?: string
        /** Категории стикера, если sendMediaAsSticker = true */
        stickerCategories?: string[],
        /** Должен ли бот отправлять цитируемое сообщение без цитаты в случае ошибки получения цитаты?
         * @default true (включено) */
        ignoreQuoteErrors?: boolean
        /**
         * Должен ли бот ждать результата отправки сообщения?
         * @default false
         */
        waitUntilMsgSent?: boolean
    }

    /** Опции для редактирования сообщения */
    export interface MessageEditOptions {
        /** Показывать предварительный просмотр ссылок. Не влияет на мультиустройственные аккаунты. */
        linkPreview?: boolean
        /** ID пользователей, упоминаемых в сообщении */
        mentions?: string[]
        /** Дополнительные опции */
        extra?: any
    }

    export interface MediaFromURLOptions {
        client?: Client
        filename?: string
        unsafeMime?: boolean
        reqOptions?: RequestInit
    }

    /** Медиа, прикреплённое к сообщению */
    export class MessageMedia {
        /** MIME-тип вложения */
        mimetype: string
        /** Данные файла в Base64 */
        data: string
        /** Имя файла документа. Может быть null */
        filename?: string | null
        /** Размер документа в байтах. Может быть null. */
        filesize?: number | null

        /**
         * @param {string} mimetype MIME type of the attachment
         * @param {string} data Base64-encoded data of the file
         * @param {?string} filename Document file name. Value can be null
         * @param {?number} filesize Document file size in bytes. Value can be null.
         */
        constructor(mimetype: string, data: string, filename?: string | null, filesize?: number | null)

        /** Создаёт экземпляр MessageMedia из локального пути к файлу */
        static fromFilePath: (filePath: string) => MessageMedia

        /** Создаёт экземпляр MessageMedia из URL */
        static fromUrl: (url: string, options?: MediaFromURLOptions) => Promise<MessageMedia>
    }

    export type MessageContent = string | MessageMedia | Location | Poll | Contact | Contact[] | List | Buttons | ScheduledEvent

    /**
     * Представляет контакт в WhatsApp
     *
     * @example 
     * {
     *   id: {
     *     server: 'c.us',
     *     user: '554199999999',
     *     _serialized: `554199999999@c.us`
     *   },
     *   number: '554199999999',
     *   isBusiness: false,
     *   isEnterprise: false,
     *   labels: [],
     *   name: undefined,
     *   pushname: 'John',
     *   sectionHeader: undefined,
     *   shortName: undefined,
     *   statusMute: false,
     *   type: 'in',
     *   verifiedLevel: undefined,
     *   verifiedName: undefined,
     *   isMe: false,
     *   isUser: true,
     *   isGroup: false,
     *   isWAContact: true,
     *   isMyContact: false
     * }
     */
    export interface Contact {
        /** Номер телефона контакта */
        number: string,
        /** Указывает, является ли контакт бизнес-аккаунтом */
        isBusiness: boolean,
        /** ID, представляющий контакт */
        id: ContactId,
        /** Указывает, является ли контакт корпоративным аккаунтом */
        isEnterprise: boolean,
        /** Указывает, является ли контакт групповым */
        isGroup: boolean,
        /** Указывает, является ли контакт контактом текущего пользователя */
        isMe: boolean,
        /** Указывает, сохранён ли номер в контактах текущего телефона */
        isMyContact: boolean
        /** Указывает, является ли контакт пользовательским */
        isUser: boolean,
        /** Указывает, зарегистрирован ли номер в WhatsApp */
        isWAContact: boolean,
        /** Указывает, заблокировали ли вы этот контакт */
        isBlocked: boolean,
        /** @todo проверить тип labels. Документация отсутствует */
        labels?: string[],
        /** Имя контакта, сохранённое текущим пользователем */
        name?: string,
        /** Имя, которое контакт настроил для публичного отображения */
        pushname: string,
        /** @todo отсутствует документация */
        sectionHeader: string,
        /** Сокращённая версия имени */
        shortName?: string,
        /** Указывает, отключены ли статусы контакта */
        statusMute: boolean,
        /** @todo отсутствует документация */
        type: string,
        /** @todo отсутствует документация */
        verifiedLevel?: undefined,
        /** @todo отсутствует документация */
        verifiedName?: undefined,

        /** Возвращает URL профиля контакта, если настройки приватности это позволяют */
        getProfilePicUrl: () => Promise<string>,

        /** Возвращает чат, соответствующий этому контакту. 
         * Вернёт null при запросе чата текущего пользователя.
         */
        getChat: () => Promise<Chat>,
        
        /** Возвращает код страны контакта, (1541859685@c.us) => (1) */
        getCountryCode(): Promise<string>,
        
        /** Возвращает форматированный номер контакта, (12345678901@c.us) => (+1 (234) 5678-901) */
        getFormattedNumber(): Promise<string>,
        
        /** Блокирует контакт в WhatsApp */
        block: () => Promise<boolean>,

        /** Разблокирует контакт в WhatsApp */
        unblock: () => Promise<boolean>,

        /** Получает текущую информацию "about" контакта. Вернёт null, если у вас нет прав на чтение статуса. */
        getAbout: () => Promise<string | null>,
        
        /** Получает общие группы контакта с вами. Вернёт пустой массив, если общих групп нет. */
        getCommonGroups: () => Promise<ChatId[]>

    }

    export interface ContactId {
        server: string,
        user: string,
        _serialized: string,
    }
    
    export interface BusinessCategory {
        id: string,
        localized_display_name: string,
    }

    export interface BusinessHoursOfDay {
        mode: string,
        hours: number[] 
    }
    
    export interface BusinessHours {
        config: {
            sun: BusinessHoursOfDay,
            mon: BusinessHoursOfDay,
            tue: BusinessHoursOfDay,
            wed: BusinessHoursOfDay,
            thu: BusinessHoursOfDay,
            fri: BusinessHoursOfDay,
        }
        timezone: string,
    }
    
    

    export interface BusinessContact extends Contact {
        /** 
         * Бизнес-профиль контакта
         */
        businessProfile: {
            /** ID бизнес-профиля контакта */
            id: ContactId,

            /** Тег бизнес-профиля контакта */
            tag: string,

            /** Описание бизнес-профиля контакта */
            description: string,

            /** Категории бизнес-профиля контакта */
            categories: BusinessCategory[],

            /** Опции бизнес-профиля контакта */
            profileOptions: {
                /** Коммерческий опыт бизнес-профиля контакта */
                commerceExperience: string,
                
                /** Параметры корзины бизнес-профиля контакта */
                cartEnabled: boolean,
            }

            /** Email бизнес-профиля контакта */
            email: string,

            /** Веб-сайты бизнес-профиля контакта */
            website: string[],

            /** Широта бизнес-профиля контакта */
            latitude: number,
            
            /** Долгота бизнес-профиля контакта */
            longitude: number,
            
            /** Рабочие часы бизнес-профиля контакта */
            businessHours: BusinessHours
            
            /** Адрес бизнес-профиля контакта */
            address: string,
            
            /** Страница Facebook бизнес-профиля контакта */
            fbPage: object,
            
            /** Показывает, связан ли бизнес-профиль контакта */
            ifProfileLinked: boolean
            
            /** Обложка бизнес-профиля контакта */
            coverPhoto: null | any,
        }
    }

    export interface PrivateContact extends Contact {

    }

    /**
     * Представляет чат в WhatsApp
     *
     * @example
     * {
     *   id: {
     *     server: 'c.us',
     *     user: '554199999999',
     *     _serialized: `554199999999@c.us`
     *   },
     *   name: '+55 41 9999-9999',
     *   isGroup: false,
     *   isReadOnly: false,
     *   unreadCount: 6,
     *   timestamp: 1591484087,
     *   archived: false
     * }
     */
    export interface Chat {
        /** Указывает, архивирован ли чат */
        archived: boolean,
        /** ID, представляющий чат */
        id: ChatId,
        /** Указывает, является ли чат групповым */
        isGroup: boolean,
        /** Указывает, является ли чат только для чтения */
        isReadOnly: boolean,
        /** Указывает, отключён ли звук чата */
        isMuted: boolean,
        /** Unix-время, когда отключение звука истечёт */
        muteExpiration: number,
        /** Название чата */
        name: string,
        /** Unix-время последней активности */
        timestamp: number,
        /** Количество непрочитанных сообщений */
        unreadCount: number,
        /** Последнее сообщение чата */
        lastMessage: Message,
        /** Указывает, закреплён ли чат */
        pinned: boolean,

        /** Архивировать этот чат */
        archive: () => Promise<void>,
        /** Закрепляет этот чат и возвращает его новое состояние закрепления */
        pin: () => Promise<boolean>,
        /** Открепляет этот чат и возвращает его новое состояние закрепления */
        unpin: () => Promise<boolean>,
        /** Очищает все сообщения в чате */
        clearMessages: () => Promise<boolean>,
        /** Немедленно прекращает ввод текста или запись в чате. */
        clearState: () => Promise<boolean>,
        /** Удаляет чат */
        delete: () => Promise<boolean>,
        /** Загружает сообщения чата, отсортированные от самых ранних к самым поздним. */
        fetchMessages: (searchOptions: MessageSearchOptions) => Promise<Message[]>,
        /** Выключает звук в чате навсегда, если не указана дата */
        mute: (unmuteDate?: Date) => Promise<{ isMuted: boolean, muteExpiration: number }>,
        /** Отправляет сообщение в этот чат */
        sendMessage: (content: MessageContent, options?: MessageSendOptions) => Promise<Message>,
        /** Отмечает чат как просмотренный */
        sendSeen: () => Promise<boolean>,
        /** Симулирует запись аудио в чате. Продолжится 25 секунд */
        sendStateRecording: () => Promise<void>,
        /** Симулирует набор текста в чате. Продлится 25 секунд. */
        sendStateTyping: () => Promise<void>,
        /** Разархивирует этот чат */
        unarchive: () => Promise<void>,
        /** Включает звук в чате */
        unmute: () => Promise<{ isMuted: boolean, muteExpiration: number }>,
        /** Возвращает контакт, соответствующий этому чату. */
        getContact: () => Promise<Contact>,
        /** Отмечает чат как непрочитанный */
        markUnread: () => Promise<void>,
        /** Возвращает массив всех меток, назначенных этому чату */
        getLabels: () => Promise<Label[]>,
        /** Добавляет или удаляет метки в этом чате */
        changeLabels: (labelIds: Array<string | number>) => Promise<void>
        /** Получает экземпляры всех закреплённых сообщений в чате */
        getPinnedMessages: () => Promise<[Message]|[]>
        /** Sync history conversation of the Chat */
        syncHistory: () => Promise<boolean>
        /** Добавляет или редактирует заметку клиента */
        addOrEditCustomerNote: (note: string) => Promise<void>
        /** Получает заметку клиента */
        getCustomerNote: () => Promise<{
            chatId: string;
            content: string;
            createdAt: number;
            id: string;
            modifiedAt: number;
            type: string;
        }>
    }

    export interface Channel {
        /** ID, представляющий канал */
        id: {
            server: string;
            user: string;
            _serialized: string;
        };
        /** Название канала */
        name: string;
        /** Описание канала */
        description: string;
        /** Указывает, является ли объект каналом */
        isChannel: boolean;
        /** Указывает, является ли объект группой */
        isGroup: boolean;
        /** Указывает, является ли канал только для чтения */
        isReadOnly: boolean;
        /** Количество непрочитанных сообщений */
        unreadCount: number;
        /** Unix-время последней активности */
        timestamp: number;
        /** Указывает, выключен ли звук канала */
        isMuted: boolean;
        /** Unix-время, когда выключение звука истечёт */
        muteExpiration: number;
        /** Последнее сообщение в канале */
        lastMessage: Message | undefined;

        /** Получает подписчиков канала (только тех, кто в вашем списке контактов) */
        getSubscribers(limit?: number): Promise<{contact: Contact, role: string}[]>;
        /** Обновляет тему канала */
        setSubject(newSubject: string): Promise<boolean>;
        /** Обновляет описание канала */
        setDescription(newDescription: string): Promise<boolean>;
        /** Обновляет аватар канала */
        setProfilePicture(newProfilePicture: MessageMedia): Promise<boolean>;
        /**
         * Обновляет доступные реакции в канале
         * 
         * Допустимые значения для передачи в метод:
         * 0 — NONE: реакции недоступны
         * 1 — BASIC: базовые реакции доступны: 👍, ❤️, 😂, 😮, 😢, 🙏
         * 2 — ALL: все реакции доступны
         */
        setReactionSetting(reactionCode: number): Promise<boolean>;
        /** Заглушает канал */
        mute(): Promise<boolean>;
        /** Включает звук канала */
        unmute(): Promise<boolean>;
        /** Отправляет сообщение в канал */
        sendMessage(content: string|MessageMedia, options?: MessageSendChannelOptions): Promise<Message>;
        /** Отмечает канал как просмотренный */
        sendSeen(): Promise<boolean>;
        /** Отправляет приглашение стать админом канала пользователю */
        sendChannelAdminInvite(chatId: string, options?: { comment?: string }): Promise<boolean>;
        /** Принимает приглашение стать админом канала и повышает текущего пользователя до администратора канала */
        acceptChannelAdminInvite(): Promise<boolean>;
        /** Отзывает приглашение администратора канала, отправленное владельцем канала */
        revokeChannelAdminInvite(userId: string): Promise<boolean>;
        /** Понижает администратора канала до обычного подписчика (может использоваться и для самопонижения) */
        demoteChannelAdmin(userId: string): Promise<boolean>;
        /** Загружает сообщения канала, отсортированные от самых ранних к самым поздним */
        fetchMessages: (searchOptions: MessageSearchOptions) => Promise<Message[]>;
        /**
         * Передаёт право собственности на канал другому пользователю.
         * Примечание: пользователь, которому вы передаёте право собственности, должен быть администратором канала.
         */
        transferChannelOwnership(newOwnerId: string, options?: TransferChannelOwnershipOptions): Promise<boolean>;
        /** Удаляет созданный вами канал */
        deleteChannel(): Promise<boolean>;
    }

    /** Опции для передачи права собственности на канал другому пользователю */
    export interface TransferChannelOwnershipOptions {
        /**
         * Если true, после передачи права собственности на канал другому пользователю,
         * текущий пользователь будет понижен с администратора канала до подписчика.
         */
        shouldDismissSelfAsAdmin?: boolean
    }

    /** Опции для отправки сообщения */
    export interface MessageSendChannelOptions {
        /** Подпись для изображения или видео */
        caption?: string
        /** ID пользователей для упоминания в сообщении */
        mentions?: string[]
        /** Изображение или видео для отправки */
        media?: MessageMedia
        /** Дополнительные параметры */
        extra?: any
    }

    export interface MessageSearchOptions {
        /**
         * Количество сообщений для возврата. Если лимит не установлен, будут возвращены доступные сообщения.
         * Учтите, что фактическое количество сообщений может быть меньше, если их недостаточно в разговоре.
         * Установите Infinity для загрузки всех сообщений.
         */
        limit?: number
        /**
        * Возвращать только сообщения, отправленные с номера бота, или наоборот. Чтобы получить все сообщения, оставьте параметр undefined.
        */
        fromMe?: boolean
    }

    /**
     * ID, представляющий чат
     * 
     * @example
     * id: {
     *   server: 'c.us',
     *   user: '554199999999',
     *   _serialized: `554199999999@c.us`
     * },
     */
    export interface ChatId {
        /**
         * Домен сервера WhatsApp
         * @example `c.us`
         */
        server: string,
        /**
         * Номер пользователя WhatsApp
         * @example `554199999999`
         */
        user: string,
        /**
         * Сериализованный ID
         * @example `554199999999@c.us`
         */
        _serialized: string,
    }

    export interface PrivateChat extends Chat {

    }

    export type GroupParticipant = {
        id: ContactId,
        isAdmin: boolean
        isSuperAdmin: boolean
    }

    /** Повышает или понижает участников (по ID) до обычных пользователей или администраторов */
    export type ChangeParticipantsPermissions = 
        (participantIds: Array<string>) => Promise<{ status: number }>

    /** Объект, содержащий результат метода addParticipants */
    export interface AddParticipantsResult {
        [participantId: string]: {
            code: number;
            message: string;
            isInviteV4Sent: boolean,
        }
    }

    /** Объект, содержащий опции для добавления участников */
    export interface AddParticipantsOptions {
        /**
         * Количество миллисекунд, которое нужно ждать перед добавлением следующего участника.
         * Если sleep — массив, добавляется случайное значение между sleep[0] и sleep[1]
         * (разница должна быть >=100 мс, иначе будет добавлено случайное время от sleep[1] до sleep[1]+100).
         * Если sleep — число, будет добавлена пауза равная этому значению.
         * @default [250,500]
         */
        sleep?: Array<number>|number,
        /**
         * Если true, inviteV4 будет отправлен тем участникам,
         * которые ограничили автоматическое добавление в группы,
         * иначе inviteV4 отправляться не будет
         * @default true
         */
        autoSendInviteV4?: boolean,
        /**
         * Комментарий, добавляемый к inviteV4 (по умолчанию пустая строка)
         * @default ''
         */
        comment?: string
    }

    /** Объект, содержащий информацию о запросе на вступление в группу */
    export interface GroupMembershipRequest {
        /** WID пользователя, который запрашивает вход в группу */
        id: Object;
        /** WID пользователя, создавшего этот запрос */
        addedBy: Object;
        /** WID родительской группы сообщества, к которой привязана текущая группа */
        parentGroupId: Object | null;
        /** Метод, использованный для создания запроса: NonAdminAdd/InviteLink/LinkedGroupJoin */
        requestMethod: string,
        /** Время создания запроса (Unix timestamp) */
        t: number
    }

    /** Объект, содержащий результат действия по запросу на членство */
    export interface MembershipRequestActionResult {
        /** ID пользователя, чей запрос на членство был одобрен/отклонён */
        requesterId: Array<string> | string | null;
        /** Код ошибки, возникший при выполнении операции для участника */
        error?: number;
        /** Сообщение с результатом действия по запросу на членство */
        message: string;
    }

    /** Опции для выполнения операции по запросу на членство */
    export interface MembershipRequestActionOptions {
        /** ID пользователя/пользователей, запрос на членство которых нужно обработать. Если не задано, метод найдёт все запросы для данной группы */
        requesterIds: Array<string> | string | null;
        /** Количество миллисекунд ожидания перед выполнением операции для следующего запроса. Если sleep — массив, добавляется случайная задержка между sleep[0] и sleep[1] (разница должна быть >=100 мс, иначе будет добавлена задержка между sleep[1] и sleep[1]+100). Если sleep — число, добавляется задержка равная этому числу. По умолчанию sleep [250, 500] */
        sleep: Array<number> | number | null;
    }

    export interface GroupChat extends Chat {
        /** Владелец группы */
        owner: ContactId;
        /** Дата создания группы */
        createdAt: Date;
        /** Описание группы */
        description: string;
        /** Участники группы */
        participants: Array<GroupParticipant>;
        /** Добавляет список участников по ID в группу */
        addParticipants: (participantIds: string | string[], options?: AddParticipantsOptions) => Promise<{ [key: string]: AddParticipantsResult } | string>;
        /** Удаляет список участников по ID из группы */
        removeParticipants: (participantIds: string[]) => Promise<{ status: number }>;
        /** Повышает участников по ID до админов */
        promoteParticipants: ChangeParticipantsPermissions;
        /** Понижает участников по ID до обычных пользователей */
        demoteParticipants: ChangeParticipantsPermissions;
        /** Обновляет тему группы */
        setSubject: (subject: string) => Promise<boolean>;
        /** Обновляет описание группы */
        setDescription: (description: string) => Promise<boolean>;
        /**
         * Обновляет настройку группы, разрешающую только администраторам добавлять участников.
         * @param {boolean} [adminsOnly=true] Включить или отключить опцию
         * @returns {Promise<boolean>} Возвращает true, если настройка успешно обновлена. Может вернуть false, если у пользователя нет прав.
         */
        setAddMembersAdminsOnly: (adminsOnly?: boolean) => Promise<boolean>;
        /** Обновляет настройку группы для разрешения отправки сообщений только администраторам
         * @param {boolean} [adminsOnly=true] Включить или отключить опцию
         * @returns {Promise<boolean>} Возвращает true при успешном обновлении настройки. Может вернуть false без прав.
         */
        setMessagesAdminsOnly: (adminsOnly?: boolean) => Promise<boolean>;
        /**
         * Обновляет настройку группы, разрешающую только администраторам редактировать информацию (тема, описание, фото).
         * @param {boolean} [adminsOnly=true] Включить или отключить опцию
         * @returns {Promise<boolean>} Возвращает true при успешном обновлении настройки. Может вернуть false без прав.
         */
        setInfoAdminsOnly: (adminsOnly?: boolean) => Promise<boolean>;
        /**
         * Получает массив запросов на вступление в группу
         * @returns {Promise<Array<GroupMembershipRequest>>} Массив запросов на членство
         */
        getGroupMembershipRequests: () => Promise<Array<GroupMembershipRequest>>;
        /**
         * Одобряет запросы на членство, если есть
         * @param {MembershipRequestActionOptions} options Опции для выполнения действия по запросу
         * @returns {Promise<Array<MembershipRequestActionResult>>} Возвращает массив результатов действий по запросам; пустой массив, если запросов нет
         */
        approveGroupMembershipRequests: (options: MembershipRequestActionOptions) => Promise<Array<MembershipRequestActionResult>>;
        /**
         * Отклоняет запросы на членство, если они есть
         * @param {MembershipRequestActionOptions} options Опции для выполнения действия по запросу
         * @returns {Promise<Array<MembershipRequestActionResult>>} Возвращает массив результатов действий по запросам; пустой массив, если запросов нет
         */
        rejectGroupMembershipRequests: (options: MembershipRequestActionOptions) => Promise<Array<MembershipRequestActionResult>>;
        /** Получает код приглашения для конкретной группы */
        getInviteCode: () => Promise<string>;
        /** Invalidates the current group invite code and generates a new one */
        revokeInvite: () => Promise<void>;
        /** Makes the bot leave the group */
        leave: () => Promise<void>;
        /** Устанавливает изображение группы */
        setPicture: (media: MessageMedia) => Promise<boolean>;
        /** Удаляет изображение группы */
        deletePicture: () => Promise<boolean>;
    }

    /**
     * Представляет метаданные, связанные с данным продуктом
     *
     */
    export interface ProductMetadata {
        /** Product Id */
        id: string,
        /** Product Name */
        name: string,
        /** Product Description */
        description: string,
        /** ID продавца */
        retailer_id?: string
    }

    /**
     * Представляет продукт в WhatsApp
     * @example
     * {
     * "id": "123456789",
     * "price": "150000",
     * "thumbnailId": "123456789",
     * "thumbnailUrl": "https://mmg.whatsapp.net",
     * "currency": "GTQ",
     * "name": "Store Name",
     * "quantity": 1
     * }
     */
    export interface Product {
        /** ID продукта */
        id: string,
        /** Price */
        price?: string,
        /** Эскиз продукта (thumbnail) */
        thumbnailUrl: string,
        /** Валюта */
        currency: string,
        /** Название продукта */
        name: string,
        /** Количество товара */
        quantity: number,
        /** Получает метаданные продукта */
        getData: () => Promise<ProductMetadata>
    }

    /**
    * Представляет заказ в WhatsApp
     *
     * @example
     * {
     * "products": [
     * {
     * "id": "123456789",
     * "price": "150000",
     * "thumbnailId": "123456789",
     * "thumbnailUrl": "https://mmg.whatsapp.net",
     * "currency": "GTQ",
     * "name": "Store Name",
     * "quantity": 1
     * }
     * ],
     * "subtotal": "150000",
     * "total": "150000",
     * "currency": "GTQ",
     * "createdAt": 1610136796,
     * "sellerJid": "55555555@s.whatsapp.net"
     * }
     */
    export interface Order {
        /** Список продуктов */
        products: Array<Product>,
        /** Субтотал заказа */
        subtotal: string,
        /** Итоговая сумма заказа */
        total: string,
        /** Валюта заказа */
        currency: string,
        /** Время создания заказа (Unix timestamp) */
        createdAt: number;
    }

    /**
     * Представляет платёж в WhatsApp
     *
     * @example
     * {
     * id: {
     * fromMe: true,
     * remote: {
     * server: 'c.us',
     * user: '5511999999999',
     * _serialized: '5511999999999@c.us'
     * },
     *  id: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
     * _serialized: 'true_5511999999999@c.us_AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
     * },
     * paymentCurrency: 'BRL',
     * paymentAmount1000: 1000,
     * paymentMessageReceiverJid: {
     * server: 'c.us',
     * user: '5511999999999',
     * _serialized: '5511999999999@c.us'
     * },
     * paymentTransactionTimestamp: 1623463058,
     * paymentStatus: 4,
     * paymentTxnStatus: 4,
     * paymentNote: 'note'
     * }
     */
    export interface Payment {
        /** ID платежа */
        id: object,
        /** Валюта платежа */
        paymentCurrency: string,
        /** Сумма платежа (paymentAmount1000) */
        paymentAmount1000 : number,
        /** Получатель платежа */
        paymentMessageReceiverJid : object,
        /** Временная метка транзакции платежа */
        paymentTransactionTimestamp : number,
        /** Статус платежа */
        paymentStatus : number,
        /** Целое число, представляющее текст платежа */
        paymentTxnStatus  : number,
        /** Заметка, отправленная вместе с платежом */
        paymentNote  : string;
    }
    
    /**
     * Представляет звонок в WhatsApp
     *
     * @example
     * Call {
     * id: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
     * from: '5511999999@c.us',
     * timestamp: 1625003709,
     * isVideo: false,
     * isGroup: false,
     * fromMe: false,
     * canHandleLocally: false,
     * webClientShouldHandle: false,
     * participants: []
     * }
     */
    export interface Call {
        /** ID звонка */
        id: string,
        /** От кого */
        from?: string,
        /** Unix-время создания вызова */
        timestamp: number,
        /** Является ли видеозвонком */
        isVideo: boolean,
        /** Является ли звонок групповым */
        isGroup: boolean,
        /** Указывает, отправлен ли звонок текущим пользователем */
        fromMe: boolean,
        /** Указывает, может ли звонок быть обработан в waweb */
        canHandleLocally: boolean,
        /** Указывает, должен ли звонок быть обработан в waweb */
        webClientShouldHandle: boolean,
        /** Объект с участниками */
        participants: object

        /** Отклонить звонок */
        reject: () => Promise<void>
    }

    /** Тип сообщения: List (список) */
    export class List {
        body: string
        buttonText: string
        sections: Array<any>
        title?: string | null
        footer?: string | null
        
        constructor(body: string, buttonText: string, sections: Array<any>, title?: string | null, footer?: string | null)
    }
    
    /** Тип сообщения: Buttons (кнопки) */
    export class Buttons {
        body: string | MessageMedia
        buttons: Array<{ buttonId: string; buttonText: {displayText: string}; type: number }>
        title?: string | null
        footer?: string | null
        
        constructor(body: string, buttons: Array<{ id?: string; body: string }>, title?: string | null, footer?: string | null)
    }

    /** Тип сообщения: Reaction (реакция) */
    export class Reaction {
        id: MessageId
        orphan: number
        orphanReason?: string
        timestamp: number
        reaction: string
        read: boolean
        msgId: MessageId
        senderId: string
        ack?: number
    }
    
    export type ReactionList = {
        id: string,
        aggregateEmoji: string,
        hasReactionByMe: boolean,
        senders: Array<Reaction>
    }
}

export = WAWebJS
