const express = require('express');
const route = express.Router();
require('dotenv').config();
const message_controller = require('../controllers/messages/message_controller');
const check_jwt_token = require('../middleware/user_auth');
const uploader = require('../utils/multer');

//endpoints

//to send a message
route.post('/send', check_jwt_token, uploader.single("image"), message_controller.send);

//to view a message's info
route.get('/view_info/:message_id', check_jwt_token, message_controller.view_info);

//to star/unstar a messgae
route.put('/star/:message_id', check_jwt_token, message_controller.star_message);

//to delete a message
route.delete('/delete/:message_id', check_jwt_token, message_controller.delete_message);

module.exports = route;