const Timeline = require('../../models/timeline');

const delete_post = async (req, res) => {
    const { user_id } = req.user;
    const { post_id } = req.params;
    if (!post_id) {
        return res.status(400).send({ status: "error", msg: "Bad request" });
    }
    try {
        const timeline = await Timeline.findOne({ user_id: user_id }).lean();
        if (!timeline) {
            return res.status(404).send({ status: "error", msg: "Timeline not found" });
        }
        //find the post to be deleted
        const post = timeline.posts.find(p => p._id.toString() === post_id);
        if (!post) {
            return res.status(404).send({ status: "error", msg: "Post not found" });
        }
        //delete the post
        await Timeline.updateOne(
            { user_id: user_id },
            { $pull: { posts: { _id: post_id } } }
        );
        return res.status(200).send({ status: "ok", msg: "Post deleted successfully" });
    } catch (e) {
        console.error("Error deleting post ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = delete_post;