const User = require('../../models/user');
const Message = require('../../models/message');
const Chat = require('../../models/chat');
const mongoose = require('mongoose');

const open_chat = async (req, res) => {
    const { user_id } = req.user;
    const { chat_id } = req.params;
    if (!chat_id) {
        return res.status(400).send({ status: "error", msg: "Bad request" })
    }

    try {
        const chat = await Chat.findById(chat_id)
            .populate('messages')
            .populate('pinned_messages')
            .lean();
        if (!chat) {
            return res.status(404).send({ status: "error", msg: "Chat not found" })
        }
        //confirm that the user is part of the chat
        if (!chat.user_ids.map(id => id.toString()).includes(user_id)) {
            console.log(chat.user_ids.includes(user_id))
            console.log(chat.user_ids, user_id);
            return res.status(403).send({ status: "error", msg: "User not in chat" })
        }
        //find the other user in the chat and get their online visibility settings
        const other_user_id = chat.user_ids.find(id => id.toString() !== user_id);
        const other_user = await User.findById(other_user_id).select('online_visibility excluded_from_online is_online contacts').lean();
        let can_see_online = false;
        if (other_user.online_visibility === "everyone") {
            can_see_online = true;
        }
        else if (other_user.online_visibility === "contacts") {
            //check if the user is in other user's contacts
            const is_contact = other_user.contacts.some(contact => contact.contact_id.toString() === user_id);
            if (is_contact) {
                can_see_online = true;
            }
        }
        else if (other_user.online_visibility === "limited") {
            //check if the user is in other user's excluded list
            if (!other_user.excluded_from_online.some(id => id.equals(user_id))) {
                can_see_online = true;
            }
        }
        else {
            //nobody can see
            can_see_online = false;
        }
        let other_user_online_status;
        if (can_see_online) {
            other_user_online_status = other_user.is_online;
        }
        else {
            other_user_online_status = null; //not visible
        }
        //mark all messages in the chat as read for the user
        await Message.updateMany(
            { chat_id: chat_id, read: false },
            { $set: { read: true } }
        );
        return res.status(200).send({
            status: "success",
            messages: chat.messages,
            pinned_messages: chat.pinned_messages,
            other_user_online_status: other_user_online_status
        });
    } catch (e) {
        console.error("some error occured ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = open_chat;