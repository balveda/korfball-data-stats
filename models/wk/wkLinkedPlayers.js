const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const wkLinkedPlayersSchema = new Schema({
  teamId: Number,
  changeFromId: Number,
  changeToId: Number,
  playerName: String,
  newTest: Boolean,
  playerUrl: String,
});

module.exports = mongoose.model("wklinkedplayers", wkLinkedPlayersSchema);
