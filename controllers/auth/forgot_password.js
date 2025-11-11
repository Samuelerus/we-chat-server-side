const mailer = require('../../utils/nodemailer');
const { generate_password_reset_token } = require('../../utils/special_use_tokens');


const forgot_password = async (req, res) => {
    const { email } = req.query;

    //check if email was sent
    if (!email) {
        return res.status(400).send({ 'status': 'error', msg: 'No email' });
    }

    const token = await generate_password_reset_token(email);

    await mailer.forgot_password_mail(email, `https://cart-ecommerce.com/auth/reset_password?token=${token}&email=${email}`);
    return res.status(200).send({ status: 'ok', msg: 'Password reset link sent to email if it exists' });
};

module.exports = forgot_password;