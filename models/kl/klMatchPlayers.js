const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const klMatchPlayersSchema = new Schema({
  competitionId: Number,
  matchId: Number,
  playerId: Number,
  klPlayerId: String,
  originalPlayerId: Number,
  playerTeam: String,
  playerName: String,
  playerGender: String,
  teamId: Number,
  shirtNumber: String,
  shirtInteger: Number,
  divisionLabel: String,
  startingPosition: String,
  player_id: Number,
  position: String,
  player_name: String,
  sex: String,
  foto: String,
  country: String,
  number: String,
  team_id: Number,
  total_score: Number,
  summary: Object,
  newImport: Boolean,
  league: String,
  leagueId: String,
  seniorInternationalMatch: Boolean,
  playerUrl: String,
});

module.exports = mongoose.model("kl-matchplayers", klMatchPlayersSchema);
