const User = require('../../models/user');
const Message = require('../../models/message');
const Inbox = require('../../models/inbox');
const Chat = require('../../models/chat');

const view_info = async (req, res) => {
    const { user_id } = req.user;
    const { message_id } = req.params;

    if (!message_id) {
        return res.status(400).send({ status: "error", msg: "Bad request" })
    };

    try {
        const message = await Message.findById(message_id).select('user_id recipient_id text file_url delivered read').lean();
        if (!message) {
            return res.status(404).send({ status: "error", msg: "Message not found/Invalid ID" })
        }
        //confirm user sent or was sent the message
        if (message.user_id.toString() !== user_id && message.recipient_id.toString() !== user_id) {
            return res.status(403).send({ status: "error", msg: "User unauthorized" })
        }
        return res.status(200).send({status: "ok", msg: "Success!", info: message});
    } catch (e) {
        console.error("some error occured ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = view_info;