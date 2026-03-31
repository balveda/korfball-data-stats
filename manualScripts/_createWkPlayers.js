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
      await WkPlayers.deleteMany();
      const players = await WkMatchPlayers.find({
        leagueId: "wk",
        playerId: { $ne: 0 },
      });
      for (const player of players) {
        const { playerId, playerName } = player;
        const playerUrl = formatPlayerUrl(playerName);
        const wkPlayer = await WkPlayers.findOne({ playerId });
        if (!wkPlayer) {
          await WkPlayers.create({
            playerId,
            playerUrl,
            playerName,
            playerGender: player.playerGender,
          });
        }
      }
    });

    process.exit();
  } finally {
    console.info("done");
  }
})();

// const createWkPlayerSeniorStatistics = async (playerId) => {
//   const matchPlayers = await WkMatchPlayers.find({ playerId, leagueId: "wk" });
//   const matchIds = matchPlayers.map((m) => m.matchId);
//   const seniorMatches = await WkMatches.find({
//     matchId: { $in: matchIds },
//     seniorInternationalMatch: true,
//   });
//   const seniorMatchIds = await WkMatches.find({
//     matchId: { $in: matchIds },
//     seniorInternationalMatch: true,
//   }).distinct("matchId");
//   const seniorNumberOfGoals = await WkActions.count({
//     matchId: { $in: matchIds },
//     playerId: playerId,
//     type: "score",
//     leagueId: "wk",
//   });

//   return {
//     competitionIds: seniorMatches
//       .map((m) => m.competitionId)
//       .reduce((acc, val) => {
//         return acc.includes(val) ? acc : [...acc, val];
//       }, [])
//       .sort((a, b) => a - b),
//     teamIds: seniorMatches
//       .map((m) => m.teamId)
//       .reduce((acc, val) => {
//         return acc.includes(val) ? acc : [...acc, val];
//       }, [])
//       .sort((a, b) => a - b),
//     seniorMatchIds: seniorMatches.map((m) => m.matchId).sort((a, b) => a - b),
//     seniorNumberOfMatches: seniorMatchIds.length,
//     seniorNumberOfGoals,
//   };
// };
