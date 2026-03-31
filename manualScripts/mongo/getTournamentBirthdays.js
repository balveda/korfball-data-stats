const { LOCAL_MONGO_URI } = require("../connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);

const TempPlayers = require("../../models/wk/tempWkPlayers");
const { getPlayersAndOfficialsFromFiles } = require("./databaseFunctions");

(async function example() {
  try {
    console.info("started");
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      console.log("running");
      // const tempPlayers = await TempPlayers.find();
      const { players } = await getPlayersAndOfficialsFromFiles(156);
      console.log(players.length);
      for (const player of players) {
        console.log(player);
      }
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();
