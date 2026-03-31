const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const uniquePlayersSchema = new Schema({
  uniquePlayerId: String,
  wkPlayerId: Number,
  uniquePlayerIds: Array,
  playerIds: Array,
  wkPlayerIds: Array,
  wkTeamId: Number,
  wkCloneTeamIds: Array,
  teamName: String,
  playerGender: String,
  competitionId: Number,
  competitionIds: Array,
  playerName: String,
  logo: String,
  logos: Array,
  primary: Boolean,
  playerUrl: String,
  league: String,
  leagueId: String,

  matchesStats: Array,
  numberOfMatches: Number,
  numberOfAttacks: Number,
  totalGoals: Number,
  totalShots: Number,
  shotPercentage: Number,
  totalRetentions: Number,
  totalAssists: Number,

  newImport: Boolean,
  playerStats: Object,
  manualCreate: Boolean,

  shirtNumber: String,

  hasFeaturedImage: Boolean,
});

module.exports = mongoose.model("uniqueplayers", uniquePlayersSchema);
