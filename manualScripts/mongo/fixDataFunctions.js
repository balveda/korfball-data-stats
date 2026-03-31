const { LOCAL_MONGO_URI } = require("../connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
// eslint-disable-next-line no-unused-vars
const colors = require("colors");

const Matches = require("../../models/matches");
const WkMatchPlayers = require("../../models/wk/wkMatchPlayers");
const WkMatches = require("../../models/wk/wkMatches");
const WkPlayers = require("../../models/wk/wkPlayers");
const WkActions = require("../../models/wk/wkActions");
const WkLinkedPlayers = require("../../models/wk/wkLinkedPlayers");
const WkCompetitions = require("../../models/wk/wkCompetitions");
const {
  newProcessDataAfterMatchComplete,
} = require("../../controllers/newProcessDataAfterMatchComplete");

const {
  getMatchPlayerStats,
  parseWkPlayerFromMatchPlayer,
} = require("../../controllers/wkParseDataFunctions");

const updateAllLinkedPlayersData = async (fix = false) => {
  const { numberOfLinkedPlayers } = await new Promise((resolve) => {
    mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const wkLinkedPlayers = await WkLinkedPlayers.find();
      if (!fix) {
        console.log(`checking ${wkLinkedPlayers.length} linked players data`);
        await WkPlayers.deleteMany({ playerId: null });
      }
      if (fix) {
        console.log(`updating ${wkLinkedPlayers.length} linked players data`);
      }

      for (const player of wkLinkedPlayers) {
        if (fix) {
          await WkMatchPlayers.updateMany(
            { playerId: player.changeFromId },
            {
              $set: {
                playerId: player.changeToId,
              },
            }
          );
          await WkActions.updateMany(
            { playerId: player.changeFromId },
            {
              $set: {
                playerId: player.changeToId,
              },
            }
          );
          await WkActions.updateMany(
            { playerInId: player.changeFromId },
            {
              $set: {
                playerInId: player.changeToId,
              },
            }
          );
          await WkActions.updateMany(
            { playerOutId: player.changeFromId },
            {
              $set: {
                playerOutId: player.changeToId,
              },
            }
          );
        }
        const wkPlayer = await WkPlayers.findOne({
          playerId: player.changeFromId,
        });
        if (wkPlayer) {
          console.log(
            `WkPlayersPlayerId`.yellow,
            `there is a WkPlayer record for this player with this playerId ${player.changeFromId} , has playerName ${wkPlayer.playerName}`
          );
          const changeToWkPlayer = await WkPlayers.findOne({
            playerId: player.changeToId,
          });
          console.log(
            `WkPlayersChangeToPlayerId`.green,
            `there is a WkPlayer record for the changed playerId ${player.changeToId} with this playerId, has playerName ${changeToWkPlayer.playerName}`
          );
        }
        const matchPlayers = await WkMatchPlayers.find({
          playerId: player.changeFromId,
        });
        if (matchPlayers.length) {
          console.log(
            `WkMatchPlayersPlayerId`.yellow,
            `- playerId: ${player.changeFromId} in ${matchPlayers.length} records`
          );
          console.log(
            `changeToId: ${player.changeToId}, linkedPlayerName:${player.playerName}`
          );
          console.log(`playerNames: ${matchPlayers.map((p) => p.playerName)}`);
          console.log(
            `player_names: ${matchPlayers.map((p) => p.player_name)}`
          );
        }

        const actions = await WkActions.find({ playerId: player.changeFromId });
        if (actions.length) {
          console.log(
            `WkActionsPlayerId`.yellow,
            `- playerId: ${player.changeFromId} in ${actions.length} records`
          );
          console.log(
            `changeToId: ${player.changeToId}, linkedPlayerName:${player.playerName}`
          );
          console.log(`playerNames: ${actions.map((p) => p.playerName)}`);
          console.log(`player_names: ${actions.map((p) => p.player_name)}`);
        }

        const inActions = await WkActions.find({
          playerInId: player.changeFromId,
        });
        if (inActions.length) {
          console.log(
            `WkActionsPlayerInId`.yellow,
            `- playerInId: ${player.changeFromId} in ${inActions.length} records`
          );
          console.log(
            `changeToId: ${player.changeToId}, linkedPlayerName:${player.playerName}`
          );
          console.log(`player_in: ${inActions.map((p) => p.player_in)}`);
        }

        const outActions = await WkActions.find({
          playerOutId: player.changeFromId,
        });
        if (outActions.length) {
          console.log(
            `WkActionsPlayerOutId`.yellow,
            ` - found playerOutId: ${player.changeFromId} in ${outActions.length} records`
          );
          console.log(
            `changeToId: ${player.changeToId}, linkedPlayerName:${player.playerName}`
          );
          console.log(`player_out: ${outActions.map((p) => p.player_out)}`);
        }
      }
      resolve({ numberOfLinkedPlayers: wkLinkedPlayers.length });
    });
  });
  return numberOfLinkedPlayers;
};

const updateChangedMatchesData = async (fix = false) => {
  const {
    numberOfMatchesToDelete,
    numberOfActionsToDelete,
    numberOfMatchPlayersToDelete,
    deletedMatches,
    deletedActions,
    deletedMatchPlayers,
  } = await new Promise((resolve) => {
    mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      let deletedMatches = 0;
      let deletedActions = 0;
      let deletedMatchPlayers = 0;

      const matchIds = await WkMatches.find({ competitionId: 999 }).distinct(
        "matchId"
      );
      if (fix) {
        const deletedMatchesResult = await WkMatches.deleteMany({
          matchId: { $in: matchIds },
        });
        deletedMatches = deletedMatchesResult.deletedCount;
        const deletedActionsResult = await WkActions.deleteMany({
          matchId: { $in: matchIds },
        });
        deletedActions = deletedActionsResult.deletedCount;
        const deletedMatchPlayersResult = await WkMatchPlayers.deleteMany({
          matchId: { $in: matchIds },
        });
        deletedMatchPlayers = deletedMatchPlayersResult.deletedCount;
      }
      const numberOfMatchesToDelete = matchIds.length;
      const numberOfActionsToDelete = await WkActions.find({
        matchId: { $in: matchIds },
      }).countDocuments();
      const numberOfMatchPlayersToDelete = await WkMatchPlayers.find({
        matchId: { $in: matchIds },
      }).countDocuments();

      resolve({
        numberOfMatchesToDelete,
        numberOfActionsToDelete,
        numberOfMatchPlayersToDelete,
        deletedMatches,
        deletedActions,
        deletedMatchPlayers,
      });
    });
  });
  return {
    numberOfMatchesToDelete,
    numberOfActionsToDelete,
    numberOfMatchPlayersToDelete,
    deletedMatches,
    deletedActions,
    deletedMatchPlayers,
  };
};

const deleteWkPlayersAndCreate = async () => {
  const { numberOfWkPlayers } = await new Promise((resolve) => {
    mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      await WkPlayers.deleteMany();
      const competitions = await WkCompetitions.find({ leagueId: "wk" }).sort({
        competitionId: -1,
      });
      for (const competition of competitions) {
        const { competitionId } = competition;
        console.log(competitionId);
        const matches = await WkMatches.find({ competitionId });

        const actions = await WkActions.find({ competitionId }).sort({
          _id: 1,
        });
        for (const match of matches) {
          const { matchId } = match;
          const matchPlayers = await WkMatchPlayers.find({ matchId });
          const matchActions = actions.filter((a) => a.matchId === matchId);
          for (const matchPlayer of matchPlayers) {
            const mongoWkPlayer = await WkPlayers.findOne({
              playerId: matchPlayer.playerId,
            });

            if (!mongoWkPlayer) {
              await WkPlayers.create({
                ...parseWkPlayerFromMatchPlayer(matchPlayer),
                matchesStats: getMatchPlayerStats({
                  matchPlayer,
                  actions: matchActions,
                }),
              });
            } else {
              mongoWkPlayer.matchesStats = [
                ...mongoWkPlayer.matchesStats.filter(
                  (s) => s.matchId !== matchId
                ),
                getMatchPlayerStats({
                  matchPlayer,
                  actions: matchActions,
                }),
              ];
              await mongoWkPlayer.save();
            }
          }
        }
      }
      const newWkPlayersCount = await WkPlayers.count();
      resolve({ numberOfWkPlayers: newWkPlayersCount });
    });
  });
  return { numberOfWkPlayers };
};

const processAllTaggedMatches = async () => {
  const result = await new Promise((resolve, reject) => {
    mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const matchIds = await Matches.find({ matchComplete: true }).distinct(
        "matchId"
      );
      const matches = await Matches.find({ matchComplete: true });
      let resultsCount = 0;
      if (matchIds.length === matches.length) {
        for (const match of matches) {
          const response = await newProcessDataAfterMatchComplete({
            matchId: match.matchId,
          });
          if (response.error) {
            reject(response.error);
          } else {
            if (response.statsUpdatedAfterMatch) {
              resultsCount++;
            } else {
              reject(response);
            }
          }
        }
        resolve(resultsCount);
      } else {
        reject("unique matchIds does not match the length of matches");
      }
    });
  });
  return result;
};

const processTaggedMatch = async ({ matchId }) => {
  const result = await new Promise((resolve) => {
    mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const response = await newProcessDataAfterMatchComplete({ matchId });
      resolve(response);
    });
  });
  return result;
};

module.exports = {
  updateAllLinkedPlayersData,
  updateChangedMatchesData,
  deleteWkPlayersAndCreate,
  processTaggedMatch,
  processAllTaggedMatches,
};
