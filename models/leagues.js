const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const leaguesSchema = new Schema({
  logoType: String,
  logoIdentifier: String,
  logoDimensions: Object,
  leagueId: String,
  label: String,
  active: Boolean,
  logo: String,
  colour: String,
  leagueStats: Object,
  competitionsStats: Array,
  matches: Array,
});

module.exports = mongoose.model("leagues", leaguesSchema);
