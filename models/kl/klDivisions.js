var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const klDivisionsSchema = new Schema({
  divisionId: String,
  teamId: Number,
  players: Array,
  competitionId: Number,
  competitionsStats: Array,
  matchesStats: Array,
  matchIds: Array,
  shotsStreak: Array,
});

module.exports = mongoose.model("kl-divisions", klDivisionsSchema);
