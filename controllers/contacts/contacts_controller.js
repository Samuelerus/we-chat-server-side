const add_contact = require('./add');
const search_contacts = require('./search');
const {add_to_favorites, view_favorites} = require('./favorites');
const block_user = require('./block');
const view_blacklist = require('./view_blacklist');
const delete_contact = require('./delete');

const contacts_controller = {
    add_contact,
    search_contacts,
    add_to_favorites,
    view_favorites,
    block_user,
    view_blacklist,
    delete_contact
};

module.exports = contacts_controller;