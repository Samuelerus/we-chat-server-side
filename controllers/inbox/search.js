const Message = require('../../models/message');

const search_messages = async (req, res) => {
    const { user_id } = req.user;
    const { message } = req.query;

    if (!message) {
        return res.status(400).send({ status: 'error', msg: "No message entered" })
    }

    //search for matching messages and sort by time and date
    const messages = await Message.find({
        $or: [{ user_id: user_id }, { recipient_id: user_id }],
        text: {
            $regex: message, $options: "i"
        }
    })
        .select("text")
        .sort({ timestamp: -1 })
        .lean();
    let count = messages.length;
    let msg = `Success, ${count} results found`;
    if (count === 0) {
        msg = "No results found"
    }
    return res.status(200).send({ msg, messages })
};

module.exports = search_messages;