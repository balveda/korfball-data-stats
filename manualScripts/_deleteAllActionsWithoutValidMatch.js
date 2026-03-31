/* eslint-disable no-unused-vars */

const request = require("node-fetch");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
const uri = "mongodb://127.0.0.1:27017/newKorfballData";

const WkCompetitions = require("../models/wk/wkCompetitions");
const WkMatches = require("../models/wk/wkMatches");
const WkMatchPlayers = require("../models/wk/wkMatchPlayers");
const WkPlayers = require("../models/wk/wkPlayers");
const WkActions = require("../models/wk/wkActions");
const WkLinkedPlayers = require("../models/wk/wkLinkedPlayers");

const { formatPlayerUrl } = require("../controllers/utils");

(async function example() {
  try {
    await mongoose.connect(uri).then(async () => {
      const validMatchIds = await WkMatches.find({
        leagueId: "wk",
      }).distinct("matchId");
      const invalidMatchIds = await WkActions.find({
        leagueId: "wk",
        matchId: { $nin: validMatchIds },
      }).distinct("matchId");
      console.error(invalidMatchIds);
    });

    process.exit();
  } finally {
    console.info("done");
  }
})();
