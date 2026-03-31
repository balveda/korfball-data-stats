var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const videoShortsSchema = new Schema({
  videoShortId: String,
  createdById: String,
  type: String,
  title: String,
  playerId: String,
  videoActions: Array,
  players: Array,
  teams: Array,
  matches: Array,
  settings: Object,
  competitions: Array,
});

module.exports = mongoose.model("videoShorts", videoShortsSchema);
