const express = require('express');
const route = express.Router();
require('dotenv').config();
const timeline_controller = require('../controllers/timeline/timeline_controller');
const check_jwt_token = require('../middleware/user_auth');
const uploader = require('../utils/multer');

//endpoints

//to post to timeline
route.post('/post', check_jwt_token, uploader.single("image"), timeline_controller.post_to_timeline);

//to view a timeline (or the user's)
route.get('/view', check_jwt_token, timeline_controller.view_timeline);

//to like/unlike a post
route.post('/like_post/:post_id', check_jwt_token, timeline_controller.like_post);

//to delete a post from your timeline
route.delete('/delete_post/:post_id', check_jwt_token, timeline_controller.delete_post);

module.exports = route;