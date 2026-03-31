const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const commentaryMatchPlayersSchema = new Schema({
  basePlayer: Boolean,
  competitionId: Number,
  competitionName: String,
  matchId: String,
  playerId: String,
  playerTeam: String,
  playerName: String,
  playerGender: String,
  teamId: String,
  photo: String,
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
  leagueId: String,
});

module.exports = mongoose.model(
  "commentarymatchplayers",
  commentaryMatchPlayersSchema
);
