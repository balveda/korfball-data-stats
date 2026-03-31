const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
const uri = "mongodb://127.0.0.1:27017/newKorfballData";

const WkMatches = require("../models/wk/wkMatches");
const { processMatchWkDataFast } = require("../controllers/commentary");

(async function example() {
  try {
    await mongoose.connect(uri).then(async () => {
      const competitionId = 156;
      const wkMatches = await WkMatches.find({ competitionId }).limit(1);
      for (const match of wkMatches) {
        const result = await processMatchWkDataFast({ match });
        console.info(match.matchId, result);
      }
    });

    process.exit();
  } finally {
    console.info("done");
  }
})();
