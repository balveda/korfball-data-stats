var mongoose = require("mongoose");
var Schema = mongoose.Schema;

const videoShortCompositionsSchema = new Schema({
  competitionId: String,
  createdById: String,
  type: String,
  videoShortId: String,
  compositionIndex: Number,
  start: Number,
  end: Number,
  component: String,
  data: Object,
});

module.exports = mongoose.model(
  "videoShortCompositions",
  videoShortCompositionsSchema
);
