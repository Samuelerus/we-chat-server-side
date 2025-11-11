const Message = require('../../models/message');
const Chat = require('../../models/chat');

const search_in_chat = async (req, res) => {
    const { user_id } = req.user;
    const { chat_id } = req.params;
    const { message } = req.query;

    if (!message) {
        return res.status(400).send({ status: 'error', msg: "No message entered" })
    }

    //search for the chat
    const chat = await Chat.findById(chat_id).lean();
    if (!chat) {
        return res.status(404).send({ status: 'error', msg: "Chat not found" })
    }
    //confirm that the user is part of the chat
    if (!chat.user_ids.map(id => id.toString()).includes(user_id)) {
        return res.status(403).send({ status: 'error', msg: "User not in chat" })
    }

    //search for matching messages and sort by time and date
    const messages = await Message.find({ 
        chat_id: chat_id, 
        text: {
            $regex: message, $options: "i"
        }})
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

module.exports = search_in_chat;