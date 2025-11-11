const activate = require('./activate');
const forgot_password = require('./forgot_password');
const login = require('./login');
const otp = require('./otp');
const reset_password = require('./reset_password');
const signup = require('./signup');

const auth_controller = {
    activate,
    forgot_password,
    login,
    otp,
    reset_password,
    signup
};
module.exports = auth_controller;