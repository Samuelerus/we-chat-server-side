const Message = require('../../models/message');
const Group = require('../../models/group');

const search_in_group = async (req, res) => {
    const { user_id, phone_no } = req.user;
    const { group_id } = req.params;
    const { message } = req.query;

    if (!message) {
        return res.status(400).send({ status: 'error', msg: "No message entered" })
    }

    //search for the group
    const group = await Group.findById(group_id).lean();
    if (!group) {
        return res.status(404).send({ status: 'error', msg: "Group not found" })
    }
    //confirm that the user is part of the group
    if (!group.member_phone_no.includes(phone_no)) {
        return res.status(403).send({ status: 'error', msg: "User not in group" })
    }

    //search for matching messages and sort by time and date
    const messages = await Message.find({ group_id: group_id,
        text: { $regex: message, $options: "i" }
    })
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

module.exports = search_in_group;