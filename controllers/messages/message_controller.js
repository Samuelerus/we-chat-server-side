const send = require('./send');
const view_info = require('./view_info');
const star_message = require('./star_message');
const delete_message = require('./delete_message');

const message_controller = {
    send,
    view_info,
    star_message,
    delete_message
};

module.exports = message_controller;