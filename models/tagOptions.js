const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const tagOptionsSchema = new Schema({
  optionId: String,
  optionType: String,
  optionLabel: String,
  optionText: String,
});

module.exports = mongoose.model("tagoptions", tagOptionsSchema);
