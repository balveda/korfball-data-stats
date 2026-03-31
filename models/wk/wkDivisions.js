var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const wkDivisionsSchema = new Schema({
  divisionId: String,
  teamId: Number,
  divisionStats: Object,
  playerIds: Array,
  matchesStats: Array,
});

module.exports = mongoose.model("wkdivisions", wkDivisionsSchema);
