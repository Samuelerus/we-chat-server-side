const jwt = require('jsonwebtoken');
const mailer = require('../../utils/nodemailer');
const { generate_profile_link } = require('../../utils/special_use_tokens');
const { decrypt } = require('../../utils/otp');

const User = require('../../models/user');

const activate = async (req, res) => {
    const { email, otp } = req.body;
    const user = await User.findOne({ email: email }).lean();

    try {
        if (!user || !user.otp) {
            return res.status(400).send({ status: 'error', msg: "Invalid email" });
        }

        const encrypted = user.otp.code;
        const decrypted = decrypt(encrypted, process.env.OTP_PASSKEY);

        if (otp !== decrypted) {
            return res.status(400).send({ status: 'error', msg: "Invalid OTP" });
        }

        if (user.otp.expires_at < Date.now()) {
            await User.updateOne({ email: email },
                {
                    $unset: { otp: "" }
                }
            )
            return res.status(400).send({ status: 'error', msg: "OTP expired" });
        }
        await User.findOneAndUpdate({ email: email },
            {
                is_verified: true,
                is_online: true,
                $unset: { otp: "" }
            }
        );
        const profile_link = generate_profile_link(user._id)
        await mailer.welcome_mail(email, user.fullname, profile_link);

        const token = jwt.sign(
            { user_id: user._id, email: email, phone_no: user.phone_no, is_verified: true },
            process.env.JWT_SECRET_KEY,
            { expiresIn: '7d' }
        );
        return res.status(200).send({ status: 'ok', msg: 'Account activated', token });
    } catch (e) {
        console.error("OTP verification failed ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = activate;