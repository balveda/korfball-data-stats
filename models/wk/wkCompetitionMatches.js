var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const wkCompetitionMatchesSchema = new Schema({
  competitionId: Number,
  matchId: Number,
  match_id: Number,
  game_name: String,
  home_team: String,
  away_team: String,
  home_team_id: Number,
  away_team_id: Number,
  home_score: Number,
  away_score: Number,
  home_flag: String,
  away_flag: String,
  date: String,
  game_length: Number,
  finished: Number,
  newImport: Boolean,
  league: String,
  leagueId: String,
});

module.exports = mongoose.model(
  "wkcompetitionmatches",
  wkCompetitionMatchesSchema
);
