const User = require('../../../models/user');

const edit_profile = async (req, res) => {
    const { user_id } = req.user;
    const { username, phone_no, email, about,  } = req.body;

    if (!username && !phone_no && !email && !about) {
        return res.status(200).send({ status: 'error', msg: "No new data provided to update profile" });
    }

    try {
        //if a phone number is entered, check that it's 11 digits
        if (phone_no && !/^\d{11}$/.test(phone_no)) {
            return res.status(400).send({ status: 'error', msg: "Phone number must be 11 digits" });
        };

        //find the user to get current details
        let existing_user = await User.findById(user_id).lean();

        //find the user by their id and update their info
        let user = await User.findByIdAndUpdate(user_id, {
            username: username || existing_user.username,
            phone_no: phone_no || existing_user.phone_no,
            email: email || existing_user.email,
            about: about || existing_user.about

        }, { new: true, password: 0, __v: 0 }).lean();
        return res.status(200).send({ status: 'ok', msg: "User profile updated successfully", user })
    } catch (e) {
        console.error("Some error occurred ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = edit_profile;