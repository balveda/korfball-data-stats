const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const tempWkPlayersSchema = new Schema({
  playerId: Number,
  teamId: Number,
  playerUrl: String,
  playerName: String,
  playerGender: String,
  playerStatistics: Object,
  playerSeniorStatistics: Object,
  linkedPlayerIds: Array,
  matchesStats: Array,
  country: String,
  tempPlayer: Boolean,
  tempCompetitionId: Number,
  shirtInteger: Number,
  age: Number,
  hasBiographicalData: Boolean,
  dataId: String,
  dob: String,
});

module.exports = mongoose.model("temp-wkplayers", tempWkPlayersSchema);
