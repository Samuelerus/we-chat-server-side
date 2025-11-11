const User = require('../../models/user');

const view_blacklist = async (req, res) => {
    const { user_id } = req.user;

    try {
        //find the user and their blocked contacts
        const blacklist = await User.findById(user_id)
            .populate({ path: "blacklist", select: "username _id" })
            .select('blacklist')
            .lean();
        let count = blacklist.blacklist.length;
        if (!blacklist) {
            return res.status(204).send({ msg: "Nothing in blacklist messages" })
        }
        return res.status(200).send({ status: "ok", msg: `Success, ${count} user(s) in blacklist`, blocked_contacts: blacklist })
    } catch (e) {
        console.error("Some error occurred ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = view_blacklist;