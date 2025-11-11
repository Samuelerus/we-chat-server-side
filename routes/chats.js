const express = require('express');
const route = express.Router();
require('dotenv').config();
const chat_controller = require('../controllers/chat/chat_controller');
const check_jwt_token = require('../middleware/user_auth');

//endpoints

//to open a chat
route.get('/open_chat/:chat_id', check_jwt_token, chat_controller.open_chat);

//to pin a message to the top of the chat
route.post('/pin_message/:message_id/:chat_id', check_jwt_token, chat_controller.pin_message);

//to search for a message/messages in the chat
route.get('/search_in_chat/:chat_id', check_jwt_token, chat_controller.search_in_chat);

//to clear a chat
route.delete('/clear_chat/:chat_id', check_jwt_token, chat_controller.clear_chat);

module.exports = route;