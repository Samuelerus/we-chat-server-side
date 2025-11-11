const view_inbox = require('./view_inbox');
const {mark_as_read, mark_as_unread} = require('./mark');
const search_messages = require('./search');

const inbox_controller = {
    view_inbox,
    mark_as_read,
    mark_as_unread,
    search_messages
};

module.exports = inbox_controller;