var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const klTeamsSchema = new Schema({
  teamName: String,
  teamId: Number,
  competitionName: String,
  competitionId: Number,
  teamFinalRanking: Number,
  chartData: Array,
  plotData: Array,
  info: Object,
  shotsObjects: Array,
  players: Array,
  numberOfMatches: Number,
  numberOfAttacks: Number,
  maxShotsInOneAttack: Number,
  attacksDuration: Number,
  averageAttackDuration: Number,
  attackSuccess: Number,
  shots: Number,
  goals: Number,
  recycledMissedShots: Number,
  nonRecycledShots: Number,
  missedShots: Number,
  shotGoalRatio: Number,
  ratioOfMissedShotsRecycled: Number,
  sortedIndex: Number,
  logo: String,
  teamNameShort: String,
  timeToFirstShot: Number,
  timeToRecycledShot: Number,
});

module.exports = mongoose.model("klTeams", klTeamsSchema);
