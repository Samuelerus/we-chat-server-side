const express = require('express');
const route = express.Router();
require('dotenv').config();
const contacts_controller = require('../controllers/contacts/contacts_controller');
const check_jwt_token = require('../middleware/user_auth');

//endpoints

//to add a contact
route.post('/add_contact', check_jwt_token, contacts_controller.add_contact);

//to search contacts
route.get('/search_contacts', check_jwt_token, contacts_controller.search_contacts);

//to add a contact to favorites
route.post('/add_to_favorites', check_jwt_token, contacts_controller.add_to_favorites);

//to view your favorite contacts
route.get('/view_favorites', check_jwt_token, contacts_controller.view_favorites);

//to block a user
route.post('/block', check_jwt_token, contacts_controller.block_user);

//to view your blacklist(blocked contacts)
route.get('/view_blacklist', check_jwt_token, contacts_controller.view_blacklist);

//to delete a contact
route.delete('/delete_contact/:contact_id', check_jwt_token, contacts_controller.delete_contact);

module.exports = route;