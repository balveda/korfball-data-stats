var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const playersSchema = new Schema({
  deleteFlag: Boolean,
  matchId: String,
  playerId: String,
  clonePlayerId: Number,
  wkPlayerId: Number,
  playerName: String,
  playerGender: String,
  teamId: String,
  wkTeamId: Number,
  teamName: String,
  playerTeam: String,
  competitionName: String,
  competitionId: Number,
  hasPlayerImage: Boolean,
  shirtNumber: String,
  shirtInteger: Number,
  divisionLabel: String,
  startingPosition: String,
  competitions: Number,
  matches: Number,
  goals: Number,
  divisionGoals: Number,
  startedMatches: Number,
  startsInAttack: Number,
  totalMatches: Number,
  countSubbedOn: Number,
  totalSeconds: Number,
  attackSeconds: Number,
  defenceSeconds: Number,
  playerUrl: String,
});

module.exports = mongoose.model("kl-players", playersSchema);
