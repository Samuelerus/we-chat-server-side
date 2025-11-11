const User = require('../../../models/user');

const unblock_user = async (req, res) => {
    const { user_id } = req.user;
    const { phone_no } = req.query;

    if (!phone_no) {
        return res.status(400).send({ status: 'error', msg: "Bad request" })
    }

    try {
        //confirm the user to be unblocked exists and is in the blacklist
        const blocked_user = await User.findOne({phone_no}).lean();
        const blacklisted = await User.findOne({_id: user_id,
            blacklist: { $in: [blocked_user._id] }
        }).lean();
        if (!blocked_user || !blacklisted) {
            return res.status(404).send({ status: 'error', msg: "User does not exist/is not in blacklist" });
        }
        
        //to unblock the user 
        await User.findByIdAndUpdate(user_id, 
            {
                $pull: {blacklist: blocked_user._id}
            }
        );
        return res.status(200).send({ status: 'ok', msg: "User unblocked" });
    } catch (e) {
        console.error("some error occured---->", e);
        return res.status(500).send({ status: 'error', msg: "Internal server error" });
    }
};

module.exports = unblock_user;