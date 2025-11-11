const express = require('express');
const route = express.Router();
require('dotenv').config();
const settings_controller = require('../controllers/settings/settings_controller');
const check_jwt_token = require('../middleware/user_auth');
const uploader = require('../utils/multer');

//endpoints

//account settings
//to change your password
route.put('/account/change_password', check_jwt_token, settings_controller.change_password);

//to edit your profile information
route.put('/account/edit_profile', check_jwt_token, settings_controller.edit_profile);

//to add/edit your profile picture
route.post('/account/edit_profile_pic', check_jwt_token, uploader.single("image"), settings_controller.edit_profile_pic);

//to logout
route.put('/account/logout', check_jwt_token, settings_controller.logout);


//privacy settings
//to unblock a user
route.put('/privacy/unblock_user', check_jwt_token, settings_controller.unblock_user);

//to change your online visiblity settings
route.put('/privacy/online_visibility', check_jwt_token, settings_controller.online_visibility);

//to change your timeline visibility settings
route.put('/privacy/timeline_visibility', check_jwt_token, settings_controller.timeline_visibility);


//other settings
//to view your starred messages
route.get('/view_starred', check_jwt_token, settings_controller.view_starred);


module.exports = route;