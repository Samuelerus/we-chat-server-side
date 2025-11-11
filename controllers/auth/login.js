const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const User = require('../../models/user');
const Message = require('../../models/message');


const login = async (req, res) => {
    const { email, password } = req.body;

    //check for the required fields
    if (!email || !password) {
        return res.status(400).send({ 'status': 'error', msg: 'All details must be inputed' })
    }

    try {
        //check if a user with this email exists
        const user = await User.findOne({ email: email }).lean();
        if (!user) {
            return res.status(404).send({ status: 'error', msg: 'no user with this email exists' });
        }

        //check if the password is correct
        if (await bcrypt.compare(password, user.password)) {
            // update user document
            await User.updateOne({ email: email }, { is_online: true }, { password: 0 }).lean();
            const token = jwt.sign(
                { user_id: user._id, email: email, phone_no: user.phone_no, is_verified: user.is_verified },
                process.env.JWT_SECRET_KEY,
                { expiresIn: '7d' }
            );

        //mark all pending messages to this user as delivered
        await Message.updateMany(
            { recipient_id: user._id, delivered: false },
            { $set: { delivered: true } }
        );
            return res.status(200).send({ status: 'ok', msg: 'Successful login', token });

        }

        return res.status(400).send({ status: 'error', msg: 'incorrect email or password' });

    } catch (e) {
        console.error("Error logging in ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = login;