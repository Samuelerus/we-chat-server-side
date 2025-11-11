const mongoose = require('mongoose');

const timelineSchema = new mongoose.Schema(
    {
        user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        posts: [
            {
                text: { type: String, default: null },
                file_url: { type: String, default: null },
                file_id: { type: String, default: null },
                likes: { type: Number, default: 0 },
                timestamp: { type: Date, default: Date.now() },
                expiry: { type: Date, default: Date.now() + 24 * 60 * 60 * 1000 }
            }
        ],
        timestamp: { type: Date, default: Date.now() }

    }, { collection: 'timelines' }
);

const Timeline = mongoose.model("Timeline", timelineSchema);
module.exports = Timeline;