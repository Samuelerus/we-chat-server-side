const cron = require('node-cron');
const cloudinary = require('../utils/cloudinary');
const Timeline = require('../models/timeline');

// Runs every hour
cron.schedule('0 * * * *', async () => {
  const now = Date.now();
  try {
    // Find timelines with expired posts
    const timelines = await Timeline.find({ "posts.expiry": { $lte: now } });

    for (const timeline of timelines) {
      let posts_to_keep = [];
      for (const post of timeline.posts) {
        if (post.expiry <= now) {
          // Delete file from Cloudinary if it exists
          if (post.file_id) {
            await cloudinary.uploader.destroy(post.file_id);
          }
          // Do not keep expired post
        } else {
          posts_to_keep.push(post);
        }
      }
      // Update timeline to remove expired posts
      await Timeline.updateOne(
        { _id: timeline._id },
        { $set: { posts: posts_to_keep } }
      );
    }
    console.log('Expired posts cleaned up');
  } catch (e) {
    console.error('Error cleaning up expired posts:', e);
  }
});