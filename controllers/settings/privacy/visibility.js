const User = require('../../../models/user');
const Timeline = require('../../../models/timeline');

const online_visibility = async (req, res) => {
    const { user_id } = req.user;
    const { setting } = req.query;

    let phone_nos;
    if (req.body) {
        phone_nos = Array.isArray(req.body) ? req.body : req.body.phone_nos;
    }

    if (!setting) {
        return res.status(200).send({ status: "ok", msg: "nothing changed" });
    }

    if (setting && (setting !== "everyone" && setting !== "contacts" && setting !== "limited" && setting !== "nobody")) {
        return res.status(400).send({ status: "error", msg: "invalid setting value" });
    }

    if (setting === "limited" && (!phone_nos || phone_nos.length === 0)) {
        return res.status(400).send({ status: "error", msg: "phone_nos required for limited setting" });
    }

    try {
        if (setting === "limited") {
            //find ids of users to be excluded
            let excluded_users = [];
            for (let phone_no of phone_nos) {
                let u = await User.findOne({ phone_no: phone_no }).select('_id').lean();
                if (u) {
                    excluded_users.push(u._id);
                }
            }
            await User.findByIdAndUpdate(user_id, { online_visibility: setting, excluded_from_online: excluded_users });
        }
        else {
            await User.findByIdAndUpdate(user_id, { online_visibility: setting });
        }
        return res.status(200).send({ status: "ok", msg: "online visibility updated successfully" });
    } catch (e) {
        console.error("Some error occurred ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};


const timeline_visibility = async (req, res) => {
    const { user_id } = req.user;
    const { setting } = req.query;

    let phone_nos;
    if (req.body) {
        phone_nos = Array.isArray(req.body) ? req.body : req.body.phone_nos;
    }

    if (!setting) {
        return res.status(200).send({ status: "ok", msg: "nothing changed" });
    }
    if (setting && (setting !== "contacts" && setting !== "limited" && setting !== "nobody")) {
        return res.status(400).send({ status: "error", msg: "invalid setting value" });
    }
    if (setting === "limited" && (!phone_nos || phone_nos.length === 0)) {
        return res.status(400).send({ status: "error", msg: "phone_nos required for limited setting" });
    }
    try {
        if (setting === "limited") {
            //find ids of users to be excluded
            let excluded_users = [];
            for (let phone_no of phone_nos) {
                let u = await User.findOne({ phone_no: phone_no }).select('_id').lean();
                if (u) {
                    excluded_users.push(u._id);
                }
            }
            await User.findByIdAndUpdate(user_id, { timeline_visibility: setting, excluded_from_timeline: excluded_users });
        }
        else {
            await User.findByIdAndUpdate(user_id, { timeline_visibility: setting });
        }
        return res.status(200).send({ status: "ok", msg: "timeline visibility updated successfully" });
    } catch (e) {
        console.error("Some error occurred ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = {
    online_visibility,
    timeline_visibility
};