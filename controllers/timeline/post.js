const cloudinary = require('../../utils/cloudinary');

const Timeline = require('../../models/timeline');

const post_to_timeline = async (req, res) => {
    const { user_id } = req.user;
    const { text } = req.body;

    if (!req.file && !text) {
        return res.status(400).send({ status: "error", msg: "Bad request" });
    }

    try {
        let file_url = "";
        let file_id = "";

        if (req.file) {
            //upload file to cloudinary
            const result = await cloudinary.uploader.upload(req.file.path, {
                folder: `timelines/user_${user_id}`,
            });
            file_url = result.secure_url;
            file_id = result.public_id;
        }

        //add the post to the user's timeline
        const timeline = await Timeline.findOne({ user_id: user_id });
        if (!timeline) {
            return res.status(404).send({ status: "error", msg: "Timeline not found" });
        }
        
        const post = {
            text: text || null,
            file_url: file_url || null,
            file_id: file_id || null,
            likes: 0,
            timestamp: Date.now(),
            expiry: Date.now() + 24 * 60 * 60 * 1000 //24 hours from now
        }

        await Timeline.updateOne(
            { user_id: user_id },
            { $push: { posts: post } }
        );
        return res.status(200).send({ status: "ok", msg: "Post added to timeline" , post});

    } catch (e) {
        console.error("Posting error ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = post_to_timeline;