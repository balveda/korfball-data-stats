const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const wkPlayersSchema = new Schema({
  playerId: Number,
  teamId: Number,
  playerUrl: String,
  playerName: String,
  playerGender: String,
  playerStatistics: Object,
  playerSeniorStatistics: Object,
  linkedPlayerIds: Array,
  matchesStats: Array,
  biographicalData: Object,
  country: String,
  tempPlayer: Boolean,
  tempCompetitionId: Number,
  shirtInteger: Number,
});

module.exports = mongoose.model("wkplayers", wkPlayersSchema);
