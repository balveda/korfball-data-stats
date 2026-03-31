var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const importStatusSchema = new Schema({
  lastImportTime: Number,
  isLiveTournament: Boolean,
  importDescription: String,
});

module.exports = mongoose.model("import-status", importStatusSchema);
