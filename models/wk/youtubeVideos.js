var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const youtubeVideosSchema = new Schema({
  kind: String,
  etag: String,
  id: String,
  snippet: {
    publishedAt: Date,
    channelId: String,
    title: String,
    description: String,
    thumbnails: Object,
    channelTitle: String,
    playlistId: String,
    position: Number,
    resourceId: Object,
  },
});

module.exports = mongoose.model("youtubevideos", youtubeVideosSchema);
