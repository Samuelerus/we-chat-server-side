const bcrypt = require('bcryptjs');

const User = require('../../../models/user');

const change_password = async (req, res) => {
    const { user_id } = req.user;
    const { oldpass, newpass, confirm } = req.body;

    //check if all fields are entered
    if (!oldpass || !newpass || !confirm)
        return res.status(400).send({ 'status': 'error', msg: 'All details must be inputed' });

    //check for the user
    const user = await User.findById(user_id).lean();
    if (!user) { return res.status(404).send({ 'status': 'error', msg: "Not found" }) };

    //check if the old password matches
    if (await bcrypt.compare(oldpass, user.password) !== true) {
        return res.status(400).send({ 'status': 'error', msg: "Incorrect Password" })
    }

    //check if the new passwords entered match
    if (newpass !== confirm)
        return res.status(400).send({ 'status': 'error', msg: 'Passwords must match' });

    try {
        //to change password
        const en_pass = await bcrypt.hash(newpass, 10);
        await User.updateOne({ _id: user_id }, { password: en_pass });

        return res.status(200).send({ status: 'ok', msg: 'Password updated' })
    } catch (e) {
        console.error("Some error occurred ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = change_password;