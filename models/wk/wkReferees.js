var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const wkRefereesSchema = new Schema({
  refereeId: Number,
  name: String,
  level: String,
  role: String,
  country: String,
  matchIds: Array,
  seniorInternationalMatchIds: Array,
});

module.exports = mongoose.model("wkreferees", wkRefereesSchema);
