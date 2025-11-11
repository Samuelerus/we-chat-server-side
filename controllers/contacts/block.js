const User = require('../../models/user');

const block_user = async (req, res) => {
    const { user_id } = req.user;
    const { phone_no } = req.query;

    if (!phone_no) {
        return res.status(400).send({ status: 'error', msg: "Bad request" })
    }

    try {
        //confirm the user to be blocked exists
        const blocked_user = await User.findOne({phone_no}).lean();
        if (!blocked_user) {
            return res.status(404).send({ status: 'error', msg: "No user with this phone number" });
        }
        
        //to block the user 
        await User.findByIdAndUpdate(user_id, 
            {
                $addToSet: {blacklist: blocked_user._id}
            }
        );
        return res.status(200).send({ status: 'ok', msg: "User blocked" });
    } catch (e) {
        console.error("some error occured---->", e);
        return res.status(500).send({ status: 'error', msg: "Internal server error" });
    }
};

module.exports = block_user;