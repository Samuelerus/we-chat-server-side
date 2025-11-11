const cloudinary = require('../../utils/cloudinary');


const User = require('../../models/user');
const Message = require('../../models/message');
const Inbox = require('../../models/inbox');
const Chat = require('../../models/chat');

const send_message = async (req, res) => {
    const { user_id } = req.user;
    const { phone_no, text } = req.body;
    
    if (!req.body || !phone_no || (!text && !req.file)) {
        return res.status(400).send({ status: 'error', msg: "No message content or phone number entered" })
    }

    const recipient = await User.findOne({ phone_no: phone_no }).lean();
    if (!recipient) {
        return res.status(404).send({ status: 'error', msg: "Recipient not found" });
    }

    //check that the sender is not in the recipient's  blacklist
    const blacklisted = await User.findOne({ phone_no: phone_no, blacklist: { $in: [user_id] } }).lean();
    if (blacklisted) {
        return res.status(403).send({ status: 'error', msg: "Message not sent" });
    }

    try {
        let file_url = "";
        let file_id = "";

        if (req.file) {
            //upload file to cloudinary
            const result = await cloudinary.uploader.upload(req.file.path, {
                folder: `message_files/user_${user_id}`,
            });
            file_url = result.secure_url;
            file_id = result.public_id;
        }

        const message = new Message();
        message.user_id = user_id;
        message.recipient_id = recipient._id;
        message.text = text;
        message.file_url = file_url || null;
        message.file_id = file_id || null;
        if (recipient.is_online) {
            message.delivered = true;
        } else {
            message.delivered = false;
        }
        message.read = false;
        message.timestamp = Date.now();

        await message.save();

        const chat = await Chat.findOne({ user_ids: { $all: [user_id, recipient._id] } });
        if (!chat) {
            const new_chat = new Chat();
            new_chat.user_ids = [user_id, recipient._id];
            new_chat.messages = [message._id];
            new_chat.timestamp = Date.now();
            await new_chat.save();

            await Message.findByIdAndUpdate(message._id,
                { chat_id: new_chat._id }
            );
        } else {
            await Chat.findOneAndUpdate({ user_ids: { $all: [user_id, recipient._id] } },
                { $push: { messages: message._id } }
            );

            await Message.findByIdAndUpdate(message._id,
                { chat_id: chat._id }
            );
        }

        await Inbox.findOneAndUpdate({ user_id: recipient._id },
            {
                $push: {
                    messages: {
                        _id: message._id,
                        from: user_id,
                        text: text,
                        file_id: file_id || null,
                        file_url: file_url || null
                    }
                }
            }
        )
        return res.status(200).send({ status: 'ok', msg: "Message sent", msg: text, file_url: file_url });
    } catch (e) {
        console.error("Message not sent ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = send_message;