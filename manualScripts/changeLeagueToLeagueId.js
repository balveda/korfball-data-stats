const { LOCAL_MONGO_URI } = require("../manualScripts/connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
const UniquePlayers = require("../models/uniquePlayers");
const Competitions = require("../models/competitions");
const WkMatchPlayers = require("../models/wk/wkMatchPlayers");
const WkMatches = require("../models/wk/wkMatches");
const WkCompetitions = require("../models/wk/wkCompetitions");
const WkActions = require("../models/wk/wkActions");
const WkTeams = require("../models/wk/wkTeams");

(async function example() {
  try {
    console.info("started");
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const competitions = await Competitions.find();
      const uniquePlayers = await UniquePlayers.find();
      const wkActions = await WkActions.find();
      const wkCompetitions = await WkCompetitions.find();
      const wkMatches = await WkMatches.find();
      const wkMatchPlayers = await WkMatchPlayers.find();
      const wkTeams = await WkTeams.find();
      for (const item of competitions) {
        item.leagueId = item.league;
        await item.save();
      }
      for (const item of uniquePlayers) {
        item.leagueId = item.league;
        await item.save();
      }
      for (const item of wkActions) {
        item.leagueId = item.league;
        await item.save();
      }
      for (const item of wkCompetitions) {
        item.leagueId = item.league;
        await item.save();
      }
      for (const item of wkMatches) {
        item.leagueId = item.league;
        await item.save();
      }
      for (const item of wkMatchPlayers) {
        item.leagueId = item.league;
        await item.save();
      }
      for (const item of wkTeams) {
        item.leagueId = item.league;
        await item.save();
      }
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();
