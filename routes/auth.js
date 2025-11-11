const express = require('express');
const route = express.Router();
require('dotenv').config();
const auth_controller = require('../controllers/auth/auth_controller');

//endpoints

//to signup
route.post('/signup', auth_controller.signup);

//to regenerate otp if the first attempt was unsuccessful
route.post('/otp', auth_controller.otp);

//to verify otp and activate account
route.post('/activate', auth_controller.activate);

//to login
route.put('/login', auth_controller.login);

//for forgotten passwords
route.get('/forgot_password', auth_controller.forgot_password);

//to reset password
route.put('/reset_password', auth_controller.reset_password);


module.exports = route;