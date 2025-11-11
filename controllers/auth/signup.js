const bcrypt = require('bcryptjs');
const mailer = require('../../utils/nodemailer');
const { generate_OTP, encrypt } = require('../../utils/otp');

const User = require('../../models/user');
const Inbox = require('../../models/inbox');
const Timeline = require('../../models/timeline');


//to signing up
const signup = async (req, res) => {
    const { username, phone_no, email, password } = req.body;

    //check for the required fields
    if (!username || !phone_no || !email || !password) {
        return res.status(400).send({ 'status': 'error', msg: 'All details must be inputed' })
    };

    //check if phone_no is exactly 11 digits
    if (!/^\d{11}$/.test(phone_no)) {
        return res.status(400).send({ status: 'error', msg: "Phone number must be 11 digits" });
    };

    //check if the email matches the correct format
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).send({ status: 'error', msg: 'Invalid email format' });
    };

    if (password.length < 8) {
        return res.status(400).send({ status: 'error', msg: "Password must be at least 8 characters long" });
    };

    try {
        //check if a user with this email or phone number already exists
        const match = await User.findOne({ email: email, phone_no: phone_no }).lean();
        if (match) {
            return res.status(400).send({ status: 'error', msg: 'User with this email already exists' });
        }

        //create a user object
        const user = new User();
        user.username = username;
        user.phone_no = phone_no;
        user.email = email;
        user.password = await bcrypt.hash(password, 10);
        user.contacts = [];
        user.starred_messages = [];
        user.blacklist = [];
        user.is_online = false;
        user.is_verified = false;
        user.otp = {};
        user.timestamp = Date.now();

        //save user document
        await user.save();

        //create a new inbox for the user
        const inbox = new Inbox();
        inbox.user_id = user._id;
        inbox.phone_no = user.phone_no;
        inbox.messages = [];
        inbox.timestamp = Date.now();
        
        await inbox.save();

        //create a new timeline document for the user
        const timeline = new Timeline();
        timeline.user_id = user._id;
        timeline.posts = [];
        timeline.timestamp = Date.now();

        await timeline.save();


        //generate OTP
        const otp = generate_OTP();
        const encrypted = encrypt(otp, process.env.OTP_PASSKEY);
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
        console.error("Account creation failed ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
}

module.exports = signup;