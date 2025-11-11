const User = require('../../models/user');
const Group = require('../../models/group');

const add_members = async (req, res) => {
    const { phone_no } = req.user;
    const { group_id } = req.params;
    const { new_member_phone_nos } = req.body;

    if (!new_member_phone_nos || !Array.isArray(new_member_phone_nos) || new_member_phone_nos.length === 0) {
        return res.status(400).send({ status: 'error', msg: "No new member phone numbers provided" });
    }

    try {
        // Find the group by ID
        const group = await Group.findById(group_id).lean();
        if (!group) {
            return res.status(404).send({ status: 'error', msg: "Group not found" });
        }

        // Check if the requester is an admin of the group
        if (!group.admin_phone_nos.includes(phone_no)) {
            return res.status(403).send({ status: 'error', msg: "Only admins can add new members" });
        }

        // Verify that the new members exist
        const users = await User.find({ phone_no: { $in: new_member_phone_nos } }).lean();
        const existing_phone_nos = users.map(user => user.phone_no);
        const invalid_phone_nos = new_member_phone_nos.filter(phone => !existing_phone_nos.includes(phone));
        if (invalid_phone_nos.length > 0) {
            return res.status(404).send({ status: 'error', msg: `No users found with the following phone numbers: ${invalid_phone_nos.join(', ')}` });
        };

        // Add new members to the group
        await Group.findByIdAndUpdate(group_id,
            { $addToSet: { member_phone_no: { $each: new_member_phone_nos } } }
        );

        return res.status(200).send({ status: 'ok', msg: "New member(s) added" });
    } catch (e) {
        console.error("Error adding members to group---->", e);
        return res.status(500).send({ status: 'error', msg: "Internal server error" });
    }
};

module.exports = add_members;