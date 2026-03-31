const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const matchTagsSchema = new Schema({
  tagId: String,
  tagMatchId: String,
  accountId: String,
  publicMatchId: String,
  wkMatchId: Number,
  captureMode: String,
  realTimeCreatedAt: Number,
  videoTimeCreatedAt: Number,
  saveRealTime: Number,
  context: String,
  types: Array,
  textTags: Array,
});

module.exports = mongoose.model("matchtags", matchTagsSchema);
