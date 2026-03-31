const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const imagesSchema = new Schema({
  wkMatchId: Number,
  localPath: String,
  imageId: String,
  tags: Array,
  height: Number,
  width: Number,
});

module.exports = mongoose.model("images", imagesSchema);
