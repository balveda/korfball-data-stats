var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const usersSchema = new Schema({
  email: String,
  accountId: String,
  scope: String,
  dateOfFirstLogin: Date,
  dateOfLastLogin: Date,
  username: String,
  club: String,
  emailVerified: Boolean,
  role: String,
  numberOfCompleteMatches: Number,
  numberOfIncompleteMatches: Number,
  roles: Array,
});

module.exports = mongoose.model("users", usersSchema);
