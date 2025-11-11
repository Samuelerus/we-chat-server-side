const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const User = require('../../models/user');

const reset_password = async (req, res) => {
    const { token, email } = req.query;
    const { newpass, confirm } = req.body;

    //check if an token and email were sent
    if (!token || !email) {
        return res.status(400).send({ 'status': 'error', msg: 'No token or email provided' })
    }

    //check if both passwords were sent
    if (!newpass || !confirm)
        return res.status(400).send({ 'status': 'error', msg: 'All details must be inputed' });

    //check if the new password is at least 8 characters
    if (newpass.length < 8)
        return res.status(400).send({ 'status': 'error', msg: 'Password must be at least 8 characters long' });

    //check if the passwords entered match
    if (newpass !== confirm)
        return res.status(400).send({ 'status': 'error', msg: 'Passwords must match' });

    try {
        const hash = crypto.createHash("sha256").update(token).digest("hex");
        //check if a user with that email exists
        const user = await User.findOne({
            email,
            reset_password_token: hash,
            reset_password_expires: { $gt: Date.now() }
        }).lean();
        if (!user) {
            return res.status(404).send({ status: 'error', msg: 'no such user found and/or invalid token' });
        }

        //to change password
        const en_pass = await bcrypt.hash(newpass, 10);
        await User.updateOne({ email }, {
            password: en_pass,

            $unset: { reset_password_token: "", reset_password_expires: "" }

        });

        return res.status(200).send({ status: 'ok', msg: 'Password successfully reset' })

    } catch (e) {
        console.error("Some error occurred ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = reset_password;