const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
    {
        user_ids: [
            { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
        ],
        messages: [
            { type: mongoose.Schema.Types.ObjectId, ref: "Message", required: true },
        ],
        pinned_messages: [
            { type: mongoose.Schema.Types.ObjectId, ref: "Message", required: true },
        ],
        timestamp: { type: Date, default: Date.now() }
    }, { collection: 'chats' }
);

const Chat = mongoose.model("Chat", chatSchema);
module.exports = Chat;