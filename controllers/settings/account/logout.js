const User = require('../../../models/user');


const logout = async (req, res) => {
   const { user_id } = req.user;
    try {
        //check if a user with the id exists and log them out
        await User.updateOne({ _id: user_id }, { is_online: false });
        return res.status(200).send({ status: 'ok', msg: 'Successful logout' });
    } catch (e) {
        console.error("Some error occurred ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = logout;