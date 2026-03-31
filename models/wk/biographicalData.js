var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const biographicalDataSchema = new Schema({
  name: String,
  country: String,
  shirtNumber: String,
  familyName: String,
  givenName: String,
  nickname: String,
  startingAge: String,
  introductionToKorfball: String,
  otherSports: String,
  currentClub: String,
  internationalEvents: String,
  strengths: String,
  influenceCoach: String,
  roleModel: String,
  shoutOut: String,
  outsideKorfball: String,
  homeTown: String,
  occupation: String,
  otherKorfballActivities: String,
  internationalDevelopment: String,
  socialMeda: String,
  teamId: Number,
  playerId: Number,
  playerUrl: String,
  timestamp: String,
  age: Number,
  officialUrl: String,
  dataId: String,
});

module.exports = mongoose.model("biographical-data", biographicalDataSchema);
