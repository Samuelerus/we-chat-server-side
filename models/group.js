const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema(
    {
        admin_phone_nos: [
            { type: String, ref: "User" }
        ],
        member_phone_no: [
            { type: String, ref: "User" }
        ],
        messages: [
            { type: mongoose.Schema.Types.ObjectId, ref: "Message", required: true }
        ],
        pinned_messages: [
            { type: mongoose.Schema.Types.ObjectId, ref: "Message", required: true }
        ],
        timestamp: { type: Date, default: Date.now() }
    }, { collection: 'groups' }
);

const Group = mongoose.model("Group", groupSchema);
module.exports = Group;