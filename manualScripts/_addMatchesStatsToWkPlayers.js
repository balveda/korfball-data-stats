const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
const uri = "mongodb://127.0.0.1:27017/newKorfballData";

const WkMatchPlayers = require("../models/wk/wkMatchPlayers");
const WkPlayers = require("../models/wk/wkPlayers");
const { getWkPlayerMatchStats } = require("../controllers/commentary");

const processByPlayer = async (playerId) => {
  const matches = await WkMatchPlayers.find({ playerId, leagueId: "wk" }).sort({
    matchId: 1,
  });
  const matchesStats = [];
  for (const match of matches) {
    // const matchStats = await getWkPlayerMatchStats({
    //   playerId,
    //   matchId: match.matchId,
    // });
    matchStats.started = ["A", "D"].includes(match.position) ? 1 : 0;
    matchStats.position = match.position;
    matchStats.matchId = match.matchId;
    matchStats.competitionId = match.competitionId;
    matchStats.seniorInternationalMatch = match.seniorInternationalMatch;
    matchStats.teamId = match.teamId;
    matchesStats.push(matchStats);
  }
  await WkPlayers.findOneAndUpdate({ playerId }, { $set: { matchesStats } });
};

(async function example() {
  try {
    await mongoose.connect(uri).then(async () => {
      const playerIds = await WkMatchPlayers.find({
        leagueId: "wk",
        competitionId: 156,
      }).distinct("playerId");

      let c = 0;
      for (const playerId of playerIds) {
        const check = await WkPlayers.findOne({ playerId: playerId });
        if (!check) console.error("no wkPlayer", playerId);
        console.info(c, "playerId", playerId);
        await processByPlayer(playerId);
        c++;
        if (c % 10 === 1) {
          console.info(c, "playerId", playerId);
        }
      }
    });

    process.exit();
  } finally {
    console.info("done");
  }
})();

// const players = await WkPlayers.aggregate([
//   {
//     $addFields: {
//       matchesCount: { $size: { $ifNull: ["$matchesStats", []] } },
//     },
//   },
//   {
//     $sort: { matchesCount: -1 },
//   },
// ]).limit(1);
// const player = players[0];
