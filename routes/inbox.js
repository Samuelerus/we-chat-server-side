const express = require('express');
const route = express.Router();
require('dotenv').config();
const inbox_controller = require('../controllers/inbox/inbox_controller');
const check_jwt_token = require('../middleware/user_auth');

//endpoints

//to view your inbox
route.get('/view_inbox', check_jwt_token, inbox_controller.view_inbox);

//to search messages in your inbox
route.get('/search', check_jwt_token, inbox_controller.search_messages);

//to mark as read
route.put('/mark_as_read/:chat_id', check_jwt_token, inbox_controller.mark_as_read);

//to mark as unread
route.put('/mark_as_unread/:chat_id', check_jwt_token, inbox_controller.mark_as_unread);

module.exports = route;