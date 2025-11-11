const mongoose = require('mongoose');

const inboxSchema = new mongoose.Schema(
    {
        user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        phone_no: { type: String, required: true },
        messages: [
            {
                _id: { type: mongoose.Schema.Types.ObjectId, ref: "Message", required: true },
                from: { type: String, ref: "User", required: true },
                text: String,
                file_id: {type: String, default: null},
                file_url: {type: String, default: null}
            },
        ],
        timestamp: { type: Date, default: Date.now() }
    }, { collection: 'inboxes' }
);

const Inbox = mongoose.model("Inbox", inboxSchema);
module.exports = Inbox;