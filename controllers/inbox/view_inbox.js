const Chat = require('../../models/chat');
const Inbox = require('../../models/inbox');


const view_inbox = async (req, res) => {
    const { user_id } = req.user;

    try {
        const inbox = await Inbox.findOne({ user_id: user_id })
            .populate('messages')
            .sort({ 'messages.timestamp': -1 })
            .lean();
        if (!inbox) {
            return res.status(404).send({ status: "error", msg: "No inbox" })
        }
        
        //fetch the chats in the inbox
        const chats = await Chat.find({ user_ids: { $in: [user_id] } }).populate('messages').lean();
        const all_messages = chats.flatMap(chat => chat.messages);
        const read = all_messages.filter(msg => msg.read === true);
        const unread = all_messages.filter(msg => msg.read === false);

        return res.status(200).send({ status: "success", 
            inbox: inbox._id,
            read_messages: read, 
            unread_messages: unread 
        });
    } catch (e) {
        console.error("some error occured ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = view_inbox;