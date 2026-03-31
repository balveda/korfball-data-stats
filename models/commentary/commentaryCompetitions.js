const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const commentaryCompetitionsSchema = new Schema({
  competitionId: Number,
  competitionName: String,
  startDate: String,
  endDate: String,
  ID: Number,
  title: String,
  start_date: String,
  end_date: String,
  country: String,
  competitionRanking: Array,
  competition_ranking: Array,
  poolRanking: Array,
  newImport: Boolean,
  logo: String,
  league: String,
  leagueId: String,
  featuredImage: String,
  matchIds: Array,
});

module.exports = mongoose.model(
  "commentarycompetitions",
  commentaryCompetitionsSchema
);
