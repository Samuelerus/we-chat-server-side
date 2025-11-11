const mongoose = require('mongoose');
const Counter = require('./counter');

const userSchema = new mongoose.Schema(
  {
    custom_id: { type: String, unique: true },
    username: String,
    phone_no: String,
    email: String,
    password: String,
    contacts: [
      {
        contact_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        contact_name: String,
        contact_phone_no: String,
        chat: { type: mongoose.Schema.Types.ObjectId, ref: "Chat"},
        favorites: {type: Boolean, default: false}
      }
    ],
    about: {type: String, default: null},
    starred_messages: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Message", required: true }
    ],
    blacklist: [
      { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
    ],
    //role: { type: String, enum: ["member", "admin"], default: "member" },
    is_online: { type: Boolean, default: false },
    is_verified: { type: Boolean, default: false },
    profile_img_url: { type: String, default: null },
    profile_img_id: { type: String, default: null },
    online_visibility: { type: String, enum: ["everyone", "contacts", "limited", "nobody"], default: "everyone" },
    excluded_from_online: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", default: [] }],
    timeline_visibility: { type: String, enum: ["contacts", "limited", "nobody"], default: "contacts" },
    excluded_from_timeline: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", default: [] }],
    reset_password_token: {type: String, default: undefined},
    reset_password_expires: {type: Date, default: undefined},
    otp: {
      code: String,
      expires_at: Date
    },
    timestamp: Date
  },
  { collection: 'users' }
)

// Auto-generate customId before saving
userSchema.pre('save', async function (next) {
  if (this.isNew) {
    const counter = await Counter.findOneAndUpdate(
      { name: 'user' },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    this.custom_id = `user_${counter.seq.toString().padStart(3, '0')}`;
  }
  next();
});


const model = mongoose.model('User', userSchema);
module.exports = model;