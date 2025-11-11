const User = require('../../models/user');

const delete_contact = async (req, res) => {
    const { user_id } = req.user;
    const { contact_id } = req.params;

    if (!contact_id) {
        return res.status(400).send({ status: 'error', msg: "No contact ID entered" })
    };

    try {
        //confirm the contact is among the user's contacts
        const contact = await User.findOne({ _id: user_id, "contacts.contact_id": contact_id }).lean();
        if (!contact) {
            return res.status(404).send({ status: 'error', msg: "Contact not found" });
        }
        //delete the contact from user's contact list
        const user = await User.findByIdAndUpdate(
            user_id,
            { $pull: { contacts: { contact_id: contact_id } } },
            { new: true }
        );
        if (!user) {
            return res.status(404).send({ status: 'error', msg: "User/Contact not found" });
        }

        //delete the chat between the users
        await Chat.findOneAndDelete({ user_ids: { $all: [user_id, contact_id] } });
        
        return res.status(200).send({ status: 'success', msg: "Contact deleted successfully" });
    } catch (e) {
        console.error("Error deleting contact---->", e);
        return res.status(500).send({ status: 'error', msg: "Internal server error" });
    }   
};

module.exports = delete_contact;