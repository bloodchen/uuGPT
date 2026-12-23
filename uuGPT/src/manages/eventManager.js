import mitt from 'mitt';

export const eventBus = mitt();

export const EventTypes = {
//   MESSAGE_SENT: 'message:sent',
//   MESSAGE_RECEIVED: 'message:received',
//   CHAT_SWITCHED: 'chat:switched',
    NEW_CHAT_START: 'newChat:start',
    NEW_CHAT_END: 'newChat:end',
};