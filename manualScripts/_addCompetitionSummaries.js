const { LOCAL_MONGO_URI } = require("../manualScripts/connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);

const WkCompetitions = require("../models/wk/wkCompetitions");

const { getCompetitionSummary } = require("../controllers/importApiData");
const { getKlCompetitionSummary } = require("../controllers/klData");

(async function example() {
  try {
    console.info("started");
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      //   const wkCompetitions = await WkCompetitions.find({
      //     leagueId: "wk",
      //   });
      //   for (const competition of wkCompetitions) {
      //     competition.competitionSummary = await getCompetitionSummary({
      //       competitionId: competition.competitionId,
      //     });
      //     await competition.save();
      //   }
      // });
      const klCompetitions = await WkCompetitions.find({
        leagueId: "kl",
      });
      for (const competition of klCompetitions) {
        competition.competitionSummary = await getKlCompetitionSummary(
          competition.competitionId
        );
        if ([2020, 2018].includes(competition.competitionId)) {
          competition.competitionSummary.numberOfMatches =
            competition.competitionSummary.numberOfCapturedMatches;
        }
        await competition.save();
      }
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();
