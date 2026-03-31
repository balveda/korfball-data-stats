const { LOCAL_MONGO_URI } = require("../connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
const { Table } = require("console-table-printer");
// eslint-disable-next-line no-unused-vars
const colors = require("colors");

const WkActions = require("../../models/wk/wkActions");
const WkDivisions = require("../../models/wk/wkDivisions");
const WkMatches = require("../../models/wk/wkMatches");
const WkMatchPlayers = require("../../models/wk/wkMatchPlayers");
const WkTeams = require("../../models/wk/wkTeams");
const WkPlayers = require("../../models/wk/wkPlayers");
const WkLinkedPlayers = require("../../models/wk/wkLinkedPlayers");

const {
  addDivisionIdsToActions,
  sumArrayObjects,
} = require("./wkDataHelperFunctions");

const { linkPlayersWkData } = require("../../controllers/wkParseDataFunctions");

const { processMatchWkDataFast } = require("../../controllers/commentary");

const { commandObjects } = require("./wkCommandsData");
const wkLinkedPlayers = require("../../models/wk/wkLinkedPlayers");

const processAllMatchesWkData = async () => {
  try {
    const result = await new Promise((resolve) => {
      mongoose.connect(LOCAL_MONGO_URI).then(async () => {
        const matches = await WkMatches.find({ leagueId: "wk" });
        for (const match of matches) {
          await processMatchWkDataFast({ match });
        }

        resolve(matches);
      });
    });
    return result;
  } catch (err) {
    return { error: err };
  }
};

const createWkTeamDivisions = async (teamId) => {
  const matches = await WkMatches.find({
    leagueId: "wk",
    $or: [{ homeTeamId: teamId }, { awayTeamId: teamId }],
  });
  for (const match of matches) {
    const actionsWithoutDivisionIds = await WkActions.find({
      matchId: match.matchId,
    }).sort({
      wkActionIndex: 1,
    });
    const players = await WkMatchPlayers.find({ matchId: match.matchId });
    const actions = addDivisionIdsToActions({
      actions: actionsWithoutDivisionIds,
      players,
      match,
    });
    const homeVsAway = match.homeTeamId === teamId ? "home" : "away";
    const teamDivisions = actions.reduce((acc, val) => {
      if (!acc.includes(val[`${homeVsAway}AttackDivisionId`])) {
        acc.push(val[`${homeVsAway}AttackDivisionId`]);
      }
      if (!acc.includes(val[`${homeVsAway}DefenceDivisionId`])) {
        acc.push(val[`${homeVsAway}DefenceDivisionId`]);
      }
      return acc;
    }, []);

    for (const divisionId of teamDivisions) {
      const goals = actions.filter(
        (a) =>
          a.goal &&
          a.teamId === teamId &&
          a[`${homeVsAway}AttackDivisionId`] === divisionId
      ).length;

      const goalsAgainst = actions.filter(
        (a) =>
          a.goal &&
          a.teamId !== teamId &&
          a[`${homeVsAway}DefenceDivisionId`] === divisionId
      ).length;

      const timeOnPitch = actions
        .filter(
          (a) =>
            a[`${homeVsAway}AttackDivisionId`] === divisionId ||
            a[`${homeVsAway}DefenceDivisionId`] === divisionId
        )
        .reduce(
          (acc, val) => (val.addToMatchTime ? acc + val.addToMatchTime : acc),
          0
        );
      const firstAction = actions.find((a) => a.wkActionIndex === 0);
      const started =
        firstAction[`${homeVsAway}AttackDivisionId`] === divisionId ||
        firstAction[`${homeVsAway}DefenceDivisionId`] === divisionId
          ? 1
          : 0;
      const timeInAttack = actions
        .filter((a) => a[`${homeVsAway}AttackDivisionId`] === divisionId)
        .reduce(
          (acc, val) => (val.addToMatchTime ? acc + val.addToMatchTime : acc),
          0
        );
      const matchStats = {
        matchId: match.matchId,
        competitionId: match.competitionId,
        goals,
        goalsAgainst,
        timeOnPitch,
        timeInAttack,
        started,
      };
      const mongoDivision = await WkDivisions.findOne({ divisionId, teamId });
      if (mongoDivision) {
        mongoDivision.matchesStats = [
          ...mongoDivision.matchesStats.filter(
            (m) => m.matchId !== match.matchId
          ),
          matchStats,
        ];
        await mongoDivision.save();
      } else {
        const playerIds = divisionId
          .slice(1, -1)
          .split("-")
          .map((p) => parseInt(p));
        if (playerIds.length === 4) {
          await WkDivisions.create({
            divisionId,
            teamId,
            matchesStats: [matchStats],
            playerIds,
          });
        }
      }
    }
  }
};

const createWkDivisions = async () => {
  try {
    const result = await new Promise((resolve) => {
      mongoose.connect(LOCAL_MONGO_URI).then(async () => {
        await WkDivisions.deleteMany();
        const teams = await WkTeams.find({ leagueId: "wk" });
        for (const team of teams) {
          console.log("creating divisions for ", team.teamName);
          await createWkTeamDivisions(team.teamId);
        }

        const divisions = await WkDivisions.find();
        for (const division of divisions) {
          division.divisionStats = sumArrayObjects(division.matchesStats, [
            "matchId",
            "competitionId",
          ]);
          division.divisionStats.matches = division.matchesStats.length;
          division.divisionStats.divisionId = division.divisionId;
          await division.save();
        }

        resolve(divisions);
      });
    });
    return result;
  } catch (err) {
    return { error: err };
  }
};

const createWkTeamsStats = async () => {
  try {
    const result = await new Promise((resolve) => {
      mongoose.connect(LOCAL_MONGO_URI).then(async () => {
        const teams = await WkTeams.find({ leagueId: "wk" });
        for (const team of teams) {
          const { teamId } = team;
          const matches = await WkMatches.find({
            leagueId: "wk",
            $or: [{ homeTeamId: teamId }, { awayTeamId: teamId }],
            finished: 1,
          });
          console.log(matches.length);
          const goals = matches.reduce((acc, val) => {
            if (val.homeTeamId === teamId) {
              return acc + val.homeScore;
            } else {
              return acc + val.awayScore;
            }
          }, 0);
          const goalsAgainst = matches.reduce((acc, val) => {
            if (val.homeTeamId === teamId) {
              return acc + val.awayScore;
            } else {
              return acc + val.homeScore;
            }
          }, 0);
          const won = matches.reduce((acc, val) => {
            if (val.homeTeamId === teamId) {
              return acc + (val.homeScore > val.awayScore ? 1 : 0);
            } else {
              return acc + +(val.homeScore < val.awayScore ? 1 : 0);
            }
          }, 0);
          const lost = matches.reduce((acc, val) => {
            if (val.homeTeamId === teamId) {
              return acc + (val.homeScore < val.awayScore ? 1 : 0);
            } else {
              return acc + +(val.homeScore > val.awayScore ? 1 : 0);
            }
          }, 0);
          const drawn = matches.reduce((acc, val) => {
            return acc + (val.homeScore === val.awayScore ? 1 : 0);
          }, 0);
          team.wkStats = {
            matches: matches.length,
            goals,
            goalsAgainst,
            won,
            lost,
            drawn,
            winRatio: matches.length ? won / matches.length : 0,
          };
          await team.save();
        }

        resolve(teams);
      });
    });
    return result;
  } catch (err) {
    return { error: err };
  }
};

const summary = () => {
  commandObjects.forEach((obj) => {
    console.info(obj.command.blue, " ", obj.command);
  });
};

const linkAllData = async (linkedPlayers) => {
  const changeFromIds = linkedPlayers.map((p) => p.changeFromId);
  const matchIds = await WkMatchPlayers.find({
    leagueId: "wk",
    playerId: { $in: changeFromIds },
  }).distinct("matchId");
  console.log("linking data in matches", matchIds.length);
  for (const matchId of matchIds) {
    const mongoPlayers = await WkMatchPlayers.find({ matchId });
    const mongoActions = await WkActions.find({ matchId });
    const { matchPlayers, actions } = linkPlayersWkData({
      linkedPlayers,
      matchPlayers: mongoPlayers,
      actions: mongoActions,
    });
    await WkMatchPlayers.deleteMany({ matchId: matchId });
    await WkActions.deleteMany({ matchId: matchId });
    await WkMatchPlayers.insertMany(matchPlayers);
    await WkActions.insertMany(actions);
  }
};

const checkUniquePlayers = async ({ update }) => {
  try {
    const result = await new Promise((resolve) => {
      mongoose.connect(LOCAL_MONGO_URI).then(async () => {
        const allPlayerIds = await WkMatchPlayers.find({
          leagueId: "wk",
        }).distinct("playerId");
        const allPlayerUrls = await WkMatchPlayers.find({
          leagueId: "wk",
        }).distinct("playerUrl");
        const linkedPlayers = await wkLinkedPlayers.find();
        const wkPlayers = await WkPlayers.find({
          playerId: { $in: allPlayerIds },
        });
        const allWkPlayers = await WkPlayers.find();
        const summary = {
          allPlayerIds: allPlayerIds.length,
          allPlayerUrls: allPlayerUrls.length,
          wkPlayers: wkPlayers.length,
          allWkPlayers: allWkPlayers.length,
          linkedPlayers: linkedPlayers.length,
        };
        console.log(summary);

        const clashPlayerUrlPlayers = [];
        const newLinkedPlayers = [];
        for (const playerUrl of allPlayerUrls) {
          const wkPlayers = await WkPlayers.find({ playerUrl });
          if (wkPlayers.length > 1) {
            clashPlayerUrlPlayers.push(...wkPlayers);
          }
        }

        const distinctPlayerUrls = clashPlayerUrlPlayers
          .reduce(
            (acc, val) =>
              acc.includes(val.playerUrl) ? acc : [...acc, val.playerUrl],
            []
          )
          .filter((u) => u !== "unknown-player");
        for (const playerUrl of distinctPlayerUrls) {
          const matched = clashPlayerUrlPlayers
            .filter((p) => p.playerUrl === playerUrl)
            .sort((a, b) => (b.playerId > a.playerId ? -1 : 1));
          newLinkedPlayers.push({
            changeFromId: matched[1].playerId,
            changeToId: matched[0].playerId,
            playerName: matched[0].playerName,
            playerUrl: matched[0].playerUrl,
          });
        }

        if (newLinkedPlayers.length) {
          const tableColumns = [
            { name: "playerUrl", alignment: "left", color: "blue" },
            { name: "changeToId", alignment: "right" },
            { name: "changeFromId", alignment: "right" },
          ];
          const p = new Table({
            columns: tableColumns,
          });
          newLinkedPlayers.forEach((linkedPlayer) => {
            const { playerUrl, changeFromId, changeToId } = linkedPlayer;
            const rowObject = {
              playerUrl,
              changeToId,
              changeFromId,
            };

            p.addRow({ ...rowObject });
          });
          p.printTable();
          if (!update) {
            console.log(
              `${newLinkedPlayers.length} linkedPlayers to create`,
              "run",
              "checkuniqueplayersandupdate".blue,
              "to update"
            );
          }
        }

        if (!newLinkedPlayers.length) {
          console.log("no linked players to create");
        }

        if (update && newLinkedPlayers.length) {
          await WkLinkedPlayers.insertMany(newLinkedPlayers);
          await linkAllData(newLinkedPlayers);
          const removeWkPlayerIds = newLinkedPlayers.map((p) => p.changeFromId);

          await WkPlayers.deleteMany({ playerId: { $in: removeWkPlayerIds } });
          const processWkPlayerIds = newLinkedPlayers.map((p) => p.changeToId);
          const matchIdsToProcess = await WkMatchPlayers.find({
            playerId: { $in: processWkPlayerIds },
          }).distinct("matchId");
          console.log(
            "number of matches to process ",
            matchIdsToProcess,
            `for ${processWkPlayerIds.length}`
          );
          const matchesToProcess = await WkMatches.find({
            matchId: { $in: matchIdsToProcess },
          });
          for (const match of matchesToProcess) {
            await processMatchWkDataFast({ match });
          }
        }
        const newWkPlayers = await WkPlayers.find();
        resolve(newWkPlayers);
      });
    });
    return result;
  } catch (err) {
    console.error(err);
  }
};

module.exports = {
  createWkDivisions,
  summary,
  createWkTeamsStats,
  processAllMatchesWkData,
  checkUniquePlayers,
};
