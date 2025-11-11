const cloudinary = require('../../utils/cloudinary');
const uploader = require('../../utils/multer');

const User = require('../../models/user');
const Message = require('../../models/message');
const Inbox = require('../../models/inbox');
const Group = require('../../models/group');

const send_to_group = async (req, res) => {
    const { user_id } = req.user;
    const { group_id } = req.params;
    const { text } = req.body;
    if (!group_id) {
        return res.status(400).send({ status: 'error', msg: "No group entered" })
    };
    if (!req.body || (!text && !req.file)) {
        return res.status(400).send({ status: 'error', msg: "No message content entered" })
    }

    //find group members
    const recipients = await Group.findOne({ _id: group_id }).lean();
    if (!recipients) {
        return res.status(404).send({ status: 'error', msg: "Group not found" });
    }
    
    const recipient_phone_nos = recipients.member_phone_no;
    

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

        //get all recipients who are online
        const online_recipients = await User.find({ phone_no: { $in: recipient_phone_nos }, is_online: true }).lean();

        const message = new Message();
        message.user_id = user_id;
        message.group_id = group_id;
        message.text = text;
        message.file_url = file_url || null;
        message.file_id = file_id || null;
        if (online_recipients.length === recipient_phone_nos.length) {
            message.delivered = true;
        } else {
            message.delivered = false;
        }
        message.read = false;
        message.timestamp = Date.now();

        await message.save();

        //add the message to the group
        await Group.findByIdAndUpdate(group_id,
            {
                $push: { messages: message._id }
            }
        );

        //add the message to each recipient's inbox
        await Inbox.updateMany({ phone_no: { $in: recipient_phone_nos } },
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

module.exports = send_to_group;