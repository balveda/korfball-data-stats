const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const klPlayersSchema = new Schema({
  playerId: Number,
  klPlayerId: String,
  playerUrl: String,
  playerName: String,
  playerGender: String,
  playerStatistics: Object,
  playerSeniorStatistics: Object,
  teamIds: Array,
  matchesStats: Array,
  biographicalData: Object,
  country: String,
  tempPlayer: Boolean,
  tempCompetitionId: Number,
  shirtInteger: Number,
  photo: String,
  team2024Id: Number,
});

module.exports = mongoose.model("kl-players", klPlayersSchema);
