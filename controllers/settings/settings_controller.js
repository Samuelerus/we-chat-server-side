//account settings
const change_password = require('./account/change_password');
const edit_profile = require('./account/edit_profile');
const edit_profile_pic = require('./account/edit_profile_pic');
const logout = require('./account/logout');

//privacy settings
const unblock_user = require('./privacy/unblock_user');
const {online_visibility, timeline_visibility} = require('./privacy/visibility');

//other settings
const view_starred = require('./others/view_starred');

const settings_controller = {
    change_password,
    edit_profile,
    edit_profile_pic,
    logout,
    unblock_user,
    online_visibility,
    timeline_visibility,
    view_starred
};

module.exports = settings_controller;