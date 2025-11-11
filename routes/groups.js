const express = require('express');
const route = express.Router();
require('dotenv').config();
const group_controller = require('../controllers/groups/group_controller');
const check_jwt_token = require('../middleware/user_auth');
const uploader = require('../utils/multer');

//endpoints

//to create a group
route.post('/create_group', check_jwt_token, group_controller.create_group);

//to add members to a group (for admins only)
route.post('/add_members/:group_id', check_jwt_token, group_controller.add_members);

//to send a message to a group
route.post('/send/:group_id', check_jwt_token, uploader.single("image"), group_controller.send_to_group);

//to open a group and view its messages
route.get('/open_group/:group_id', check_jwt_token, group_controller.open_group);

//to search for a message/messages in a group
route.get('/search_in_group/:group_id', check_jwt_token, group_controller.search_in_group);

//to pin a message to the top of the group
route.post('/pin_message/:message_id/:group_id', check_jwt_token, group_controller.pin_message);

//to exit a group
route.put('/exit_group/:group_id', check_jwt_token, group_controller.exit_group);

//to delete a group (for admins only)
route.delete('/delete_group/:group_id', check_jwt_token, group_controller.delete_group);

module.exports = route;