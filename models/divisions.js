var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const divisionsSchema = new Schema({
  divisionId: String,
  wkTeamId: Number,
  wkPlayerIds: Array,
  numberOfMatches: Number,
  numberOfAttacks: Number,
  numberOfDefences: Number,
  goalsScored: Number,
  goalsConceded: Number,
  shotsTaken: Number,
  shotsAgainst: Number,
  attackSuccess: Number,
  defenceSuccess: Number,
  statistics: Object,
  matchesStats: Array,
});

module.exports = mongoose.model("divisions", divisionsSchema);
