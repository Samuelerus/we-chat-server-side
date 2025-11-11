const Timeline = require('../../models/timeline');

const like_post = async (req, res) => {
    const { post_id } = req.params;
    const { flag } = req.query; // flag=true to like, flag=false or no flag to unlike
    if (!post_id) {
        return res.status(400).send({ status: "error", msg: "Bad request" });
    }
    if (flag !== 'true' && flag !== 'false') {
        return res.status(400).send({ status: "error", msg: "Flag must be 'true' or 'false'" });
    }
    try {
        const timeline = await Timeline.findOne({ "posts._id": post_id }).lean();
        if (!timeline) {
            return res.status(404).send({ status: "error", msg: "Post not found" });
        }
        const post = timeline.posts.find(p => p._id.toString() === post_id);
        if (!post) {
            return res.status(404).send({ status: "error", msg: "Post not found" });
        }
        let new_likes = post.likes;
        if (flag === 'true') {
            new_likes += 1;
        } else {
            new_likes = Math.max(0, new_likes - 1); // prevent negative likes
        }
        await Timeline.updateOne(
            { "posts._id": post_id },
            { $set: { "posts.$.likes": new_likes } }
        );
        return res.status(200).send({ status: "ok", msg: `Likes: ${new_likes}`});
    } catch (e) {
        console.error("Some error occured ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = like_post;