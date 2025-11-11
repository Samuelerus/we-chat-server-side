const post_to_timeline = require('./post');
const view_timeline = require('./view_timeline');
const like_post = require('./like');
const delete_post = require('./delete');

const timeline_controller = {
    post_to_timeline,
    view_timeline,
    like_post,
    delete_post
};

module.exports = timeline_controller;