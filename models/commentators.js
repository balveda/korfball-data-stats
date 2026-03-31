var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const commentatorsSchema = new Schema({
  commentatorId: Number,
  name: String,
});

module.exports = mongoose.model("commentators", commentatorsSchema);
