const User = require('../../models/user');
const Chat = require('../../models/chat');

const add_contact = async (req, res) => {
    const { user_id } = req.user;
    const {contact_name, phone_no} = req.body;

    if (!contact_name || !phone_no) {
        return res.status(400).send({ status: 'error', msg: "Contact name or phone number missing" });
    }
    try {
        //check if the contact to be added has an account
        const contact_account = await User.findOne({phone_no}).lean();
        if (!contact_account) {
            return res.status(404).send({ status: 'error', msg: "No user with this number" });
        }
        
        //create chat between the two users if not already existing
        let chat = await Chat.findOne({ user_ids: { $all: [user_id, contact_account._id] } });
        if (!chat) {
            const new_chat = new Chat();
            new_chat.user_ids = [user_id, contact_account._id];
            new_chat.messages = [];
            new_chat.pinned_messages = [];
            new_chat.timestamp = Date.now();
            await new_chat.save();
            chat = new_chat;
        }

        //add person to contacts with their username or custom contact name
        await User.findByIdAndUpdate(user_id,
            {
                $addToSet: {
                    contacts: {
                        contact_id: contact_account._id,
                        contact_name: contact_name || contact_account.username,
                        contact_phone_no: phone_no,
                        chat: chat._id
                    }
                }
            }
        )
        return res.status(200).send({ status: 'success', msg: "Contact added successfully" });
    } catch (e) {
        console.error("Error adding contact---->", e);
        return res.status(500).send({ status: 'error', msg: "Internal server error" });
    }
};

module.exports = add_contact;