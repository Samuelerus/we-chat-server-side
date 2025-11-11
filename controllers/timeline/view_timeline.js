const User = require('../../models/user');
const Timeline = require('../../models/timeline');

const view_timeline = async (req, res) => {
    const { user_id, phone_no } = req.user;
    const { number } = req.query;

    try {
        const phone_number = number || phone_no;
        //find the user whose timeline is to be viewed
        const user = await User.findOne({ phone_no: phone_number }).lean();
        if (!user) {
            return res.status(404).send({ status: "error", msg: "User not found" });
        }
        if (phone_number !== phone_no) {
            //check the user's timeline visibility settings
            if (user.timeline_visibility === "nobody") {
                return res.status(403).send({ status: "error", msg: "Access denied" });
            }
            if (user.timeline_visibility === "limited") {
                //check if the requester is among the excluded users
                //check if the user is in other user's excluded list
                if (user.excluded_from_timeline.some(id => id.equals(user_id))) {
                    return res.status(403).send({ status: "error", msg: "Access denied" });
                }
            }
            if (user.timeline_visibility === "contacts") {
                //check if the requester is among the user's contacts
                const is_contact = await User.findOne({ _id: user._id, 'contacts.contact_id': user_id }).lean();
                if (!is_contact) {
                    return res.status(403).send({ status: "error", msg: "Not in contacts" });
                }
            }
            //check if the requester is in the user's blacklist
            const blacklisted = await User.findOne({ phone_no: phone_number, blacklist: { $in: [user_id] } }).lean();
            if (blacklisted) {
                return res.status(403).send({ status: "error", msg: "Access denied" });
            }
        }
        //get the user's timeline
        const timeline = await Timeline.findOne({ user_id: user._id }).lean();
        if (!timeline || !timeline.posts || timeline.posts.length === 0) {
            return res.status(200).send({ status: "ok", msg: "Nothing in timeline" });
        }
        const count = timeline.posts.length;
        return res.status(200).send({ status: "ok", msg: `Success, ${count} item(s) in Timeline`, timeline: timeline.posts });
    } catch (e) {
        console.error("some error occured ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = view_timeline;