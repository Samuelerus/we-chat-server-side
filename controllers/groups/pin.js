const Group = require('../../models/group');

const pin_message = async (req, res) => {
    const { user_id, phone_no } = req.user;
    const { message_id, group_id } = req.params;
    const { action } = req.query;
    if (!message_id || !action || !group_id) {
        return res.status(400).send({ status: "error", msg: "Bad request" })
    };

    if (action !== "pin" && action !== "unpin") {
        return res.status(400).send({ status: "error", msg: "Bad request" })
    }
    try {
        // pin or unpin the message depending on the action selected

        if (action === "pin") {
            //confirm the user is an admin of the group
            const group_admin = await Group.findOne({ _id: group_id, admin_phone_nos: { $in: [phone_no] } }).lean();
            if (!group_admin) {
                return res.status(403).send({ status: "error", msg: "Only group admins can pin messages" })
            }
            //find the group and add the message to pinned messages
            const group = await Group.findById(group_id).lean();
            if (!group) {
                return res.status(404).send({ status: "error", msg: "Group not found" })
            }
            //confirm that the message belongs to the group and user is part of the group
            if (!group.messages.map(msg => msg.toString()).includes(message_id)) {
                return res.status(403).send({ status: "error", msg: "Message not in group" })
            }
            //confirm pinned messages are less than or equal to 3, otherwise deny pinning
            if (group.pinned_messages.length >= 3) {
                return res.status(403).send({ status: "error", msg: "Cannot pin more than 3 messages" })
            }
            await Group.updateOne(
                { _id: group_id },
                { $addToSet: { pinned_messages: message_id } }
            );
        }

        if (action === "unpin") {
            //confirm the user is an admin of the group
            const group_admin = await Group.findOne({ _id: group_id, admin_phone_nos: { $in: [phone_no] } }).lean();
            if (!group_admin) {
                return res.status(403).send({ status: "error", msg: "Only group admins can pin messages" })
            }
            //find the group and add the message to pinned messages
            const group = await Group.findById(group_id).lean();
            if (!group) {
                return res.status(404).send({ status: "error", msg: "Group not found" })
            }
            //confirm that the message belongs to the group and user is part of the group
            if (!group.messages.map(msg => msg.toString()).includes(message_id)) {
                return res.status(403).send({ status: "error", msg: "Message not in group" })
            }
            await Group.updateOne(
                { _id: group_id },
                { $pull: { pinned_messages: message_id } }
            );
        }

        return res.status(200).send({ status: "success", msg: "Message pinned/unpinned to group" });
    } catch (e) {
        console.error("some error occured ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = pin_message;