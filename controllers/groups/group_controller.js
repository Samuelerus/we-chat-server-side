const create_group = require('./create');
const add_members = require('./add');
const send_to_group = require('./send');
const open_group = require('./open_group');
const search_in_group = require('./search');
const pin_message = require('./pin');
const exit_group = require('./exit_group');
const delete_group = require('./delete_group');


const group_controller = {
    create_group,
    add_members,
    send_to_group,
    open_group,
    search_in_group,
    pin_message,
    exit_group,
    delete_group
};

module.exports = group_controller;