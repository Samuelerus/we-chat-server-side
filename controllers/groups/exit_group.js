const User = require('../../models/user');
const Group = require('../../models/group');
const Inbox = require('../../models/inbox');

const exit_group = async (req, res) => {
    const { user_id, phone_no } = req.user;
    const { group_id } = req.params;
    try {
        const group = await Group.findById(group_id).lean();
        if (!group) {
            return res.status(404).send({ status: 'error', msg: "Group not found" });
        }
        //check if user is a member of the group
        if (!group.member_phone_no.includes(phone_no)) {
            return res.status(403).send({ status: 'error', msg: "You are not a member of this group" });
        }
        //remove user from group members and admins(if applicable)
        await Group.findByIdAndUpdate(group_id,
            { $pull: { member_phone_no: phone_no, admin_phone_nos: phone_no } }
        );

        //delete group messages from the user's inbox
        await Inbox.findOneAndUpdate(
            { user_id: user_id },
            { $pull: { messages: { _id: { $in: group.messages } } } }
        );

        //delete the messages from the group from the user's starred messages(if any)
        await User.findByIdAndUpdate(user_id,
            { $pull: { starred_messages: { _id: { $in: group.messages } } } }
        );


        return res.status(200).send({ status: 'success', msg: "Exited group" });
    } catch (e) {
        console.error("Error exiting group ---->", e);
        return res.status(500).send({ status: 'error', msg: "Internal server error" });
    }
};

module.exports = exit_group;