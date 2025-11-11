const mailer = require('../../utils/nodemailer');
const { generate_OTP, encrypt } = require('../../utils/otp');


const User = require('../../models/user');

//to regenerate the OTP if the first attempt was unsuccessful and send it again
const otp = async (req, res) => {
    const { email } = req.body;

    try {
        const otp = generate_OTP();
        const encrypted = encrypt(otp, process.env.OTP_PASSKEY);

        //check if the user has a previous unused otp and delete it
        const user = await User.findOne({ email });

        if (user.otp) {
            await User.findOneAndUpdate({ email: email },
                {
                    $unset: { otp: "" }
                }
            )
        }

        //store OTP with expiry (5 minutes)
        await User.findOneAndUpdate({ email: email },
            {
                otp: {
                    code: encrypted,
                    expires_at: new Date(Date.now() + 5 * 60 * 1000)
                }
            });

        await mailer.send_otp_email(email, otp, "5", process.env.MAIL_USER);
        console.log("otp generated and email sent successfully")
        return res.status(201).send({ status: 'created', msg: "OTP generated and sent. Will expire in 5 minutes" });
    } catch (e) {
        console.error("OTP generation failed or email not sent ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = otp;