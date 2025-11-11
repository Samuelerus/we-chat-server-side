const User = require('../../models/user');

const search_contacts = async (req, res) => {
    const { user_id } = req.user;
    const { name } = req.query;

    if (!name) {
        return res.status(400).send({ status: 'error', msg: "No message entered" })
    }

    //create a regex to search with
    const regex = new RegExp("^" + name, "i");

    //search for matching contacts
    const contacts = await User.find({_id: user_id, 
        contacts: { $elemMatch: { contact_name: regex } } })
        .select("contacts")
        .lean();
    let count = contacts.length;
    let msg = `Success, ${count} results found`;
    if (count === 0) {
        msg = "No results found"
    }
    return res.status(200).send({ msg, contacts })
};

module.exports = search_contacts;