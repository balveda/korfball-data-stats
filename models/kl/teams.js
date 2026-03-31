var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const teamsSchema = new Schema({
  logoType: String,
  logoIdentifier: String,
  logoDimensions: Object,
  deleteFlag: Boolean,
  teamId: String,
  teamRef: String,
  myTeam: Boolean,
  matchId: String,
  teamName: String,
  competitionName: String,
  competitionId: Number,
  ranking: Number,
  colour: String,
  textColour: String,
  shotColour: String,
  chartColour: String,
  teamNameShort: String,
  teamNameLong: String,
  countryFlag: String,
  logo: String,
  showPlayerNumbers: Boolean,
  inputsConfig: Array,
  commandsConfig: Array,
  profileConfig: String,
  hasPlayers: Boolean,
  captureShots: Boolean,
  wkTeamId: Number,
  previousColours: Array,
});

module.exports = mongoose.model("kl-teams", teamsSchema);
