const open_chat = require('./open_chat');
const pin_message = require('./pin');
const search_in_chat = require('./search');
const clear_chat = require('./clear_chat');

const chat_controller = {
    open_chat,
    pin_message,
    search_in_chat,
    clear_chat
};

module.exports = chat_controller;