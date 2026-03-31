var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const startingPositionsSchema = new Schema({
  matchId: String,
  playerId: String,
  divisionLabel: String,
  shirtNumber: Number,
  playerName: String,
  teamId: String,
  playerTeam: String,
  playerGender: String,
});

module.exports = mongoose.model("startingPositions", startingPositionsSchema);
