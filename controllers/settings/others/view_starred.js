const User = require('../../../models/user');

const view_starred = async (req, res) => {
    const { user_id } = req.user;

    try {
        //find the user and their starred messages
        const starred = await User.findById(user_id).select("starred_messages -_id").populate("starred_messages").lean()
        if (!starred) {
            return res.status(204).send({ msg: "Nothing in starred messages" })
        }
        return res.status(200).send({ status: "ok", msg: "Success", starred_messages: starred })
    } catch (e) {
        console.error("Some error occurred ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = view_starred;