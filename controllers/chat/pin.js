const Chat = require('../../models/chat');

const pin_message = async (req, res) => {
    const { user_id } = req.user;
    const { message_id, chat_id } = req.params;
    const { action } = req.query;
    if (!message_id || !action || !chat_id) {
        return res.status(400).send({ status: "error", msg: "Bad request" })
    };

    if (action !== "pin" && action !== "unpin") {
        return res.status(400).send({ status: "error", msg: "Bad request" })
    }
    try {
        // pin or unpin the message depending on the action selected
        let pinned_message;

        if (action === "pin") {
            //find the chat and add the message to pinned messages
            const chat = await Chat.findById(chat_id).lean();
            if (!chat) {
                return res.status(404).send({ status: "error", msg: "Chat not found" })
            }
            //confirm that the message belongs to the chat and user is part of the chat
            if (!chat.user_ids.map(id => id.toString()).includes(user_id)
                || !chat.messages.map(id => id.toString()).includes(message_id)) {
                return res.status(403).send({ status: "error", msg: "Message/User not in chat" })
            }
            //confirm pinned messages are less than or equal to 3, otherwise deny pinning
            if (chat.pinned_messages.length >= 3) {
                return res.status(403).send({ status: "error", msg: "Cannot pin more than 3 messages" })
            }
            await Chat.updateOne(
                { _id: chat_id },
                { $addToSet: { pinned_messages: message_id } }
            );
        }

        if (action === "unpin") {
            //find the chat and add the message to pinned messages
            const chat = await Chat.findById(chat_id).lean();
            if (!chat) {
                return res.status(404).send({ status: "error", msg: "Chat not found" })
            }
            //confirm that the message belongs to the chat and user is part of the chat
            if (!chat.user_ids.map(id => id.toString()).includes(user_id)
                || !chat.messages.map(id => id.toString()).includes(message_id)) {
                return res.status(403).send({ status: "error", msg: "Message/User not in chat" })
            }
            await Chat.updateOne(
                { _id: chat_id },
                { $pull: { pinned_messages: message_id } }
            );
        }

        return res.status(200).send({ status: "success", msg: "Message pinned/unpinned to chat" });
    } catch (e) {
        console.error("some error occured ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = pin_message;