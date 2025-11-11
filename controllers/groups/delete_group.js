const Message = require('../../models/message');
const Group = require('../../models/group');
const Inbox = require('../../models/inbox');

const delete_group = async (req, res) => {
    const { phone_no } = req.user;
    const { group_id } = req.params;

    if (!group_id) {
        return res.status(400).send({ status: "error", msg: "No id" })
    };
    try {
        //confirm group exists
        const group = await Group.findById(group_id).lean();
        if (!group) {
            return res.status(404).send({ status: "error", msg: "Group not found" })
        };
        //confirm requester is an admin
        if (!group.admin_phone_nos.includes(phone_no)) {
            return res.status(403).send({ status: "error", msg: "Only admins can delete the group" })
        }

        //delete all messages in the group
        await Message.deleteMany({ _id: { $in: group.messages } });
        //delete all messages from the group from the inbox of all members
        await Inbox.updateMany(
            { phone_no: { $in: group.member_phone_no } },
            { $pull: { messages: { _id: { $in: group.messages } } } }
        );
        //delete the group
        await Group.deleteOne({ _id: group_id });

        return res.status(200).send({ status: "success", msg: "Group deleted successfully" });
    } catch (e) {
        console.error("Error deleting group ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = delete_group;