const Message = require('../../models/message');
const Group = require('../../models/group');

const open_group = async (req, res) => {
    const { user_id, phone_no } = req.user;
    const { group_id } = req.params;
    if (!group_id) {
        return res.status(400).send({ status: "error", msg: "Bad request" })
    }

    try {
        const group = await Group.findById(group_id)
            .populate('messages')
            .populate('pinned_messages')
            .lean();
        if (!group) {
            return res.status(404).send({ status: "error", msg: "Group not found" })
        }
        //confirm that the user is part of the group
        if (!group.member_phone_no.includes(phone_no)) {
            return res.status(403).send({ status: "error", msg: "User not in group" })
        }
    
        return res.status(200).send({ status: "success", 
            messages: group.messages, 
            pinned_messages: group.pinned_messages
        });
    } catch (e) {
        console.error("some error occured ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = open_group;