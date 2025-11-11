const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
    {
        user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        recipient_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
        chat_id: { type: mongoose.Schema.Types.ObjectId, ref: "Chat", default: null },
        group_id: { type: mongoose.Schema.Types.ObjectId, ref: "Group", default: null },
        text: { type: String, default: null },
        file_url: { type: String, default: null },
        file_id: { type: String, default: null },
        delivered: { type: Boolean, default: false },
        read: { type: Boolean, default: false },
        starred: {type: Boolean, default: false},
        starred_by: [{ type: String, enum: ["sender", "recipient"], default: [] }],
        timestamp: { type: Date, default: Date.now() }
    }, { collection: 'messages' }
);

const Message = mongoose.model("Message", messageSchema);
module.exports = Message;