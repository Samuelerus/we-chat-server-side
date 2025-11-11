const cloudinary = require('cloudinary').v2;


const User = require('../../models/user');
const Message = require('../../models/message');
const Chat = require('../../models/chat');
const Inbox = require('../../models/inbox');

const delete_message = async (req, res) => {
    const { user_id } = req.user;
    const { message_id } = req.params;

    if (!message_id) {
        return res.status(400).send({ status: "error", msg: "No message ID" })
    }

    try {
        //find the message to be deleted
        const message = await Message.findById(message_id).lean();
        if (!message) {
            return res.status(404).send({ status: "error", msg: "Message not found" })
        }

        //confirm the user is the sender of the message
        const sender = await Message.findOne({ _id: message_id, user_id: user_id }).lean();
        if (!sender) {
            return res.status(403).send({ status: "error", msg: "You are not authorized to delete this message" })
        }
        //delete the message
        const deleted_message = await Message.findByIdAndDelete(message_id);
        if (!deleted_message) {
            return res.status(404).send({ status: "error", msg: "Message not found" })
        }

        //delete the message from the chat
        await Chat.findOneAndUpdate({ user_ids: { $all: [user_id, deleted_message.recipient_id] } },
            {
                $pull: { messages: message_id }
            }
        );

        //delete the message from chat's pinned messages if it was pinned
        await Chat.findOneAndUpdate({ user_ids: { $all: [user_id, deleted_message.recipient_id] } },
            {
                $pull: { pinned_messages: message_id }
            }
        );

        //delete the message from the sender's inbox
        await Inbox.findOneAndUpdate({ user_id: user_id },
            {
                $pull: {
                    messages: { _id:  message_id  }
                }
            });

        //delete the message from the user's starred messages (if it was starred)
        await User.findByIdAndUpdate(user_id,
            {
                $pull: {
                    starred_messages: message_id
                }
            });

        //recipient's starred messages (if it was starred)
        await User.findByIdAndUpdate(deleted_message.recipient_id,
            {
                $pull: {
                    starred_messages: message_id
                }
            });

        //delete the message from recipient's inbox
        await Inbox.findOneAndUpdate({ user_id: deleted_message.recipient_id },
            {
                $pull: {
                    messages: { _id:  message_id  }
                }
            });

        //delete the file from cloudinary if there is any associated with the message
        if (deleted_message.file_id) {
            const result = await cloudinary.uploader.destroy(deleted_message.file_id);
            console.log(result); // Check for result: { result: 'ok' } means success
        }

        return res.status(200).send({ status: "error", msg: "Message deleted" });
    } catch (e) {
        console.error("Deletion failed ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = delete_message;