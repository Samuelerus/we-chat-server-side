const Message = require('../../models/message');

const mark_as_read = async (req, res) => {
    const { user_id } = req.user;
    const { chat_id } = req.params;

    try {
        const result = await Message.updateMany(
            { recipient_id: user_id, chat_id, read: false },
            { $set: { read: true } }
        );
        if (result.modifiedCount === 0) {
            return res.status(204).send({ status: "success" });
        }
        return res.status(200).send({
            status: "success",
            msg: `Success, ${result.modifiedCount} messages marked as read`
        });
    } catch (e) {
        console.error("some error occured ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

const mark_as_unread = async (req, res) => {
    const { user_id } = req.user;
    const { chat_id } = req.params;

    try {
        const result = await Message.updateMany(
            { recipient_id: user_id, chat_id, read: true },
            { $set: { read: false } }
        );
        if (result.modifiedCount === 0) {
            return res.status(204).send({ status: "success" });
        }
        return res.status(200).send({
            status: "success",
            msg: `Success, ${result.modifiedCount} messages marked as unread`
        });
    } catch (e) {
        console.error("some error occured ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = { mark_as_read, mark_as_unread };