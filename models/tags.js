const mongoose = require('mongoose');

const tagsSchema = new mongoose.Schema({
  tagId: String,
  type: String,
  label: String,
  videoTime: Number,
  tagIndex: Number,
  actionIndex: Number,
  timestamp: Number,
  matchTime: Number,
  matchId: Number,
});

module.exports = mongoose.model('tags', tagsSchema);
