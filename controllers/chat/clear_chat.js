const cloudinary = require('cloudinary').v2;

const Message = require('../../models/message');
const Chat = require('../../models/chat');
const Inbox = require('../../models/inbox');

const clear_chat = async (req, res) => {
    const { user_id } = req.user;
    const { chat_id } = req.params;
    

    if (!chat_id) {
        return res.status(400).send({ status: "error", msg: "No id" })
    };
    try {
        //confirm chat exists and user is part of the chat
        const chat = await Chat.findById(chat_id).lean();
        if (!chat) {
            return res.status(404).send({ status: "error", msg: "Chat not found" })
        }
        if (!chat.user_ids.map(id => id.toString()).includes(user_id)) {
            return res.status(403).send({ status: "error", msg: "User not part of chat" })
        }
        //delete all messages in the chat
        await Message.deleteMany({ _id: { $in: chat.messages } });

        //clear messages array in chat
        await Chat.findByIdAndUpdate(chat_id, { $set: { messages: [] } });

        //delete message files from cloudinary if any
        for (const message_id of chat.messages) {
            const message = await Message.findById(message_id).lean();
            if (message && message.file_id && message.file_url) {
                await cloudinary.uploader.destroy(message.file_id);
            }
        };

        //set pinned messages to empty array
        await Chat.findByIdAndUpdate(chat_id, { $set: { pinned_messages: [] } });

        //delete all messages in this chat from the inboxes of both users
        for (const uid of chat.user_ids) {
            await Inbox.findOneAndUpdate({ user_id: uid },
                { $pull: { messages: { $in: chat.messages } } }
            );
        }
        
        
        return res.status(200).send({ status: "success", msg: "Chat cleared successfully" });
    } catch (e) {
        console.error("Error clearing chat ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = clear_chat;