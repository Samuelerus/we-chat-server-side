const User = require('../../models/user');

const add_to_favorites = async (req, res) => {
    const { user_id } = req.user;
    const { phone_no } = req.query;
    const { action } = req.body; // action can be 'add' or 'remove'

    if (!phone_no || !action || (action !== "add" && action !== "remove")) {
        return res.status(400).send({ status: 'error', msg: "Invalid contact ID or action" });
    }
    try {
        // add/remove from favorites depending on the action selected
        let contact;

        if (action === "add") {
            contact = await User.findOneAndUpdate(
                { _id: user_id, "contacts.contact_phone_no": phone_no },
                {
                    $set: {
                        "contacts.$.favorites": true,
                    }
                }, { new: true }
            );

            if (!contact) {
                return res.status(404).send({ status: "error", msg: "Contact not found" })
            }
        }

        if (action === "remove") {
            contact = await User.findOneAndUpdate(
                { _id: user_id, "contacts.contact_phone_no": phone_no },
                {
                    $set: {
                        "contacts.$.favorites": false,
                    }
                }, { new: true }
            );

            if (!contact) {
                return res.status(404).send({ status: "error", msg: "Contact not found" })
            }
        }

        return res.status(200).send({ status: "success", msg: "Contact added/removed from favorites" });
    } catch (e) {
        console.error("Error updating favorites---->", e);
        return res.status(500).send({ status: 'error', msg: "Internal server error" });
    }
};

const view_favorites = async (req, res) => {
    const { user_id } = req.user;

    try {
        const user = await User.findById(user_id).select('contacts').lean();
        if (!user) {
            return res.status(404).send({ status: 'error', msg: "User not found" });
        }
        const favorites = user.contacts.filter(contact => contact.favorites);
        if (favorites.length === 0) {
            return res.status(204).send({ status: 'ok', msg: "No favorites" });
        }

        return res.status(200).send({ status: 'success', favorites: favorites });
    } catch (e) {
        console.error("Error fetching favorites---->", e);
        return res.status(500).send({ status: 'error', msg: "Internal server error" });
    }
};



module.exports = {
    add_to_favorites,
    view_favorites
}