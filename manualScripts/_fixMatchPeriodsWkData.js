const { LOCAL_MONGO_URI } = require("../manualScripts/connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);

const WkActions = require("../models/wk/wkActions");
const WkCompetitions = require("../models/wk/wkCompetitions");
const WkMatches = require("../models/wk/wkMatches");

(async function example() {
  try {
    console.info("started");
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const competitions = await WkCompetitions.find({
        leagueId: "wk",
      }).sort({
        competitionId: -1,
      });
      for (const competition of competitions) {
        const { competitionId } = competition;
        let count = 0;
        const matches = await WkMatches.find({ competitionId });
        for (const match of matches) {
          const { matchId, matchPeriods, matchDuration } = match;
          const periodDuration = matchDuration / matchPeriods;

          const actions = await WkActions.find({ matchId });
          for (const action of actions) {
            action.matchPeriod =
              Math.floor((action.matchTimeSeconds - 1) / periodDuration) + 1;
            if (action.matchPeriod > match.matchPeriods) {
              count++;
            }
            await action.save();
          }
        }
        console.log(competitionId, count);
      }
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();
