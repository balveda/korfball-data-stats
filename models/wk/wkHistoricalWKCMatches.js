const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const wkHistoricalWKCMatchesSchema = new Schema({
  historicalCompetitionId: Number,
  historicalMatchId: Number,
  homeTeam: String,
  homeTeamId: Number,
  awayTeam: String,
  awayTeamId: Number,
  location: String,
  year: Number,
  tournamentMatchIndex: Number,
  homeScore: Number,
  awayScore: Number,
});

module.exports = mongoose.model(
  "historical-wkc-matches",
  wkHistoricalWKCMatchesSchema
);
