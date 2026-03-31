var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const klRawLinesSchema = new Schema({
  competitionId: Number,
  competitionMatchIndex: Number,
  leagueId: String,
  matchId: Number,
  fileName: String,
  aktienummer: Number,
  speler: { type: String, default: null },
  tegenstander: { type: String, default: null },
  aktieomschrijving: { type: String, default: null },
  opstelling: { type: String, default: null },
  doelpuntenvoor: Number,
  doelpuntentegen: Number,
  tijdtotaal: Number,
  tijdscherm: Number,
  nummerscherm: Number,
  nummervideo: Number,
  aktnummer: Number,
  optelveld: Number,
  afronding: { type: String, default: null },
  absoluut: { type: Date, default: null },
});

module.exports = mongoose.model("kl-raw-lines", klRawLinesSchema);
