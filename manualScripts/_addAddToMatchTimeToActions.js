const { LOCAL_MONGO_URI } = require("../manualScripts/connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);

const WkActions = require("../models/wk/wkActions");

(async function example() {
  try {
    console.info("started");
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const actions = await WkActions.find({ leagueId: "wk" }).sort({
        matchId: 1,
        wkActionIndex: 1,
      });
      let index = 0;
      for (const action of actions) {
        action.matchTimeSeconds =
          action.time < 75
            ? action.time * 60 + action.second
            : 60 * 60 + action.second;
        action.addToMatchTime =
          action.wkActionIndex === 0
            ? action.matchTimeSeconds
            : action.matchTimeSeconds - actions[index - 1].matchTimeSeconds;
        await action.save();
        index++;
      }
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();
