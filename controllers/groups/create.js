const User = require('../../models/user');
const Group = require('../../models/group');

const create_group = async (req, res) => {
    const { user_id, phone_no } = req.user;
    const { phone_nos } = req.body;

    if (!phone_nos || !Array.isArray(phone_nos) || phone_nos.length === 0) {
        return res.status(400).send({ status: 'error', msg: "No phone numbers provided" });
    }

    try {
        //find users with the provided phone numbers
        const users = await User.find({ phone_no: { $in: phone_nos } }).lean();
        if (users.length === 0) {
            return res.status(404).send({ status: 'error', msg: "No users found with the provided phone numbers" });
        }
        //include the creator's phone number in the group
        if (!phone_nos.includes(phone_no)) {
            phone_nos.push(phone_no);
        }
        //create group chat
        const group_chat = new Group();
        group_chat.admin_phone_nos = [phone_no];
        group_chat.member_phone_no = phone_nos;
        group_chat.messages = [];
        group_chat.pinned_messages = [];
        group_chat.timestamp = Date.now();
        await group_chat.save();

        return res.status(201).send({ status: 'created', msg: "Group created successfully", group_id: group_chat._id });
    } catch (e) {
        console.error("Error creating group---->", e);
        return res.status(500).send({ status: 'error', msg: "Internal server error" });
    }
};

module.exports = create_group;