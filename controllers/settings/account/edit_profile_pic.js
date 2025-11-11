const cloudinary = require('../../../utils/cloudinary');

const User = require('../../../models/user');

const edit_profile_pic = async (req, res) => {
    const { user_id } = req.user;

    if (!req.file) {
        return res.status(204).send({ status: "ok" })
    }

    try {
        //add/replace profile picture if sent
        //find the public id and url for the old profile picture if there is one
        const p_user = await User.findById(user_id).lean();

        if (p_user.profile_img_id) {
            let img_id = p_user.profile_img_id
            //upload replacement profile pic to cloudinary
            const result = await cloudinary.uploader.upload(req.file.path, {
                folder: "we_chat/profile_pics",
                public_id: img_id,
                overwrite: true,
            });
            let img_url = result.secure_url;
            //update img_url
            await User.findByIdAndUpdate(user_id, { profile_img_url: img_url })
        }
        else {
            let img_url = "";
            let img_id = "";
            //upload image to cloudinary
            const result = await cloudinary.uploader.upload(req.file.path, {
                folder: "we_chat/profile_pics"
            });
            img_url = result.secure_url;
            img_id = result.public_id;
            console.log(result);
            await User.findByIdAndUpdate(user_id, { profile_img_url: img_url, profile_img_id: img_id });
        }
        return res.status(200).send({ status: 'ok', msg: "Profile picture updated successfully"})
    } catch (e) {
        console.error("Some error occurred ----->>>", e);
        return res.status(500).send({ status: "error", msg: "some error occurred", error: e.msg })
    }
};

module.exports = edit_profile_pic;