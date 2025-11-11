const User = require('../../models/user');
const Message = require('../../models/message');


const star_message = async (req, res) => {
    const { user_id } = req.user;
    const { message_id } = req.params;
    const { action } = req.query;
    if (!message_id || !action) {
        return res.status(400).send({ status: "error", msg: "Bad request" })
    };

    if (action !== "star" && action !== "unstar") {
        return res.status(400).send({ status: "error", msg: "Bad request" })
    }
    try {
        // star/unstar the message depending on the action selected
        let message;

        if (action === "star") {
            message = await Message.findByIdAndUpdate(message_id, { starred: true }).lean();
            if (!message) {
                return res.status(404).send({ status: "error", msg: "Message not found" })
            }
            if (message.user_id.toString() === user_id) {
                await Message.findByIdAndUpdate(message_id,
                    { $addToSet: { starred_by: "sender" } });
            } else if (message.recipient_id.toString() === user_id) {
                await Message.findByIdAndUpdate(message_id,
                    { $addToSet: { starred_by: "recipient" } });
            } else {
                await Message.updateOne({ _id: message_id }, { starred: false }); // revert the starred status
                return res.status(403).send({ status: "error", msg: "You are not authorized to star/unstar this message" })
            }
            //add message to user's starred messages
            await User.findByIdAndUpdate(user_id,
                {
                    $addToSet: { starred_messages: message_id }
                }
            );
        }

        if (action === "unstar") {
            //check if the message is starred by anyone else, if not, unstar it completely
            message = await Message.findById(message_id).lean();
            if (!message) {
                return res.status(404).send({ status: "error", msg: "Message not found" })
            }
            if (message.user_id.toString() !== user_id && message.recipient_id.toString() !== user_id) {
                return res.status(403).send({ status: "error", msg: "You are not authorized to star/unstar this message" })
            }
            if (message.starred_by.length > 1) {
                await Message.findByIdAndUpdate(message_id,
                    { $pull: { starred_by: (message.user_id.toString() === user_id) ? "sender" : "recipient" } });
            }
            else {
                await Message.findByIdAndUpdate(message_id, { starred: false, starred_by: [] })
            }
            //remove message from user's starred messages
            await User.findByIdAndUpdate(user_id,
                {
                    $pull: { starred_messages: message_id }
                }
            );
        }

        return res.status(200).send({ status: "success", msg: "Message starred/unstarred" });
    } catch (e) {
        console.error("some error occured ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = star_message;