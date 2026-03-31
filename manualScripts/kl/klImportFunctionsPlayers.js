const { LOCAL_MONGO_URI } = require("../connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
// eslint-disable-next-line no-unused-vars
const colors = require("colors");

const KlRawLines = require("../../models/kl/klRawLines");

const KlPlayers = require("../../models/kl/klPlayers");
const KlMatchPlayers = require("../../models/kl/klMatchPlayers");
const KlRawActions = require("../../models/kl/rawActions");
const WkPlayers = require("../../models/wk/wkPlayers");

const WkTeams = require("../../models/wk/wkTeams");
const WkMatches = require("../../models/wk/wkMatches");

const {
  getMatchPlayersFromKlLines,
  mapKlPlayersToWkPlayers,
  cleanKlLines,
  getPlayerTimeOnPitch,
} = require("./klHelperFunctions");

const createShotsObject = (actions) => {
  const shotsObject = {};
  const shotActions = actions.filter((a) => a.shot);
  shotsObject.shots = shotActions.reduce((acc, val) => {
    return val.shot ? acc + 1 : acc;
  }, 0);
  shotsObject.goals = shotActions.reduce((acc, val) => {
    return val.goal ? acc + val.goal : acc;
  }, 0);

  shotsObject.shotGoalRatio = shotsObject.shots
    ? shotsObject.goals / shotsObject.shots
    : 0;

  return shotsObject;
};

const createShotsObjects = (actions) => {
  const openShotTypes = ["long", "short", "running-in"];
  const staticShotTypes = ["penalty", "freePass"];
  const statsObject = createShotsObject(actions.filter((a) => a.shot));
  statsObject.open = createShotsObject(
    actions.filter((a) => openShotTypes.includes(a.shotType))
  );
  statsObject.static = createShotsObject(
    actions.filter((a) => staticShotTypes.includes(a.shotType))
  );
  ["long", "short", "running-in", "penalty", "freePass"].forEach((shotType) => {
    statsObject[shotType] = createShotsObject(
      actions.filter((a) => a.shotType === shotType)
    );
  });
  return statsObject;
};

const getAllMatchPlayersFromKlRawLines = async (competitionIds) => {
  try {
    const result = await new Promise((resolve) => {
      mongoose.connect(LOCAL_MONGO_URI).then(async () => {
        const matches = await WkMatches.find({
          competitionId: { $in: competitionIds },
        }).sort({ matchId: 1 });
        const allTeams = await WkTeams.find();
        const allPlayers = await KlPlayers.find();
        const allMatchPlayers = [];
        for (const match of matches) {
          const { competitionId, matchId } = match;
          const klRawLines = await KlRawLines.find({
            $or: [{ competitionMatchIndex: matchId }, { matchId: matchId }],
            competitionId,
          });
          const klLines = cleanKlLines(klRawLines.map((l) => l.toObject()));
          const matchStartLine = klLines.find(
            (l) => l.aktieomschrijving === "START WEDSTRIJD"
          );
          const matchStartDateTime = new Date(matchStartLine.absoluut);
          klLines.map((line) => {
            if (line.speler) {
              if (line.speler === "COACH") {
                line.speler = "";
              } else {
                line.speler = line.speler.trim();
              }
            }
            if (line.tegenstander) {
              if (line.tegenstander === "COACH") {
                line.tegenstander = "";
              } else {
                line.tegenstander = line.tegenstander.trim();
              }
            }
            if (line.aktieomschrijving) {
              line.aktieomschrijving = line.aktieomschrijving.trim();
            }
            if (line.opstelling) {
              line.opstelling = line.opstelling.trim();
            }
            if (line.absoluut) {
              const actionDateTime = new Date(line.absoluut);
              line.elapsedSeconds =
                (matchStartDateTime.getTime() - actionDateTime.getTime()) /
                1000;
            }
            return line;
          });
          const teams = allTeams.filter((t) =>
            [match.homeTeamId, match.awayTeamId].includes(t.teamId)
          );
          const { players } = getMatchPlayersFromKlLines({
            klLines,
            teams,
            match,
          });
          players.map((player) => {
            const wkPlayer = allPlayers.find(
              (p) => p.playerUrl === player.playerUrl
            );
            player.playerId = wkPlayer.playerId;
            player.matchId = match.matchId;
            player.competitionId = match.competitionId;
            player.leagueId = "kl";
            return player;
          });
          for (const player of players) {
            if (!allMatchPlayers.find((p) => p.playerId === player.playerId)) {
              allMatchPlayers.push(player);
            }
            await KlMatchPlayers.findOneAndReplace(
              {
                playerId: player.playerId,
                matchId: player.matchId,
              },
              player,
              { upsert: true }
            );
          }
        }
        resolve(allMatchPlayers);
      });
    });

    return result;
  } catch (err) {
    return { error: err };
  }
};

const getAllPlayersFromKlRawLines = async (competitionIds) => {
  try {
    const players = await new Promise((resolve) => {
      mongoose.connect(LOCAL_MONGO_URI).then(async () => {
        let newPlayerId = 10000;
        const matches = await WkMatches.find({
          competitionId: { $in: competitionIds },
        }).sort({ matchId: 1 });
        const allTeams = await WkTeams.find();
        const allPlayers = [];
        for (const match of matches) {
          const { competitionId, matchId } = match;
          const klRawLines = await KlRawLines.find({
            $or: [{ competitionMatchIndex: matchId }, { matchId: matchId }],
            competitionId,
          });
          const klLines = cleanKlLines(klRawLines.map((l) => l.toObject()));

          const teams = allTeams.filter((t) =>
            [match.homeTeamId, match.awayTeamId].includes(t.teamId)
          );
          const { players } = getMatchPlayersFromKlLines({
            klLines,
            teams,
            match,
          });

          for (const player of players) {
            const wkPlayer = await WkPlayers.findOne({
              playerUrl: player.playerUrl,
            });
            if (wkPlayer) {
              player.playerId = wkPlayer.playerId;
            } else {
              player.playerId = newPlayerId;
              newPlayerId++;
            }
            const mongoKlPlayer = await KlPlayers.findOne({
              playerId: player.playerId,
            });
            if (mongoKlPlayer) {
              mongoKlPlayer.teamIds = [
                ...mongoKlPlayer.teamIds.filter((t) => t !== player.teamId),
                player.teamId,
              ];
              await mongoKlPlayer.save();
            } else {
              await KlPlayers.create({ ...player, teamIds: [player.teamId] });
            }
          }

          allPlayers.push(
            ...players.filter(
              (p) =>
                !allPlayers.find((player) => player.playerUrl === p.playerUrl)
            )
          );
        }
        if (competitionIds.includes(112)) {
          resolve(mapKlPlayersToWkPlayers(allPlayers));
        } else {
          resolve(allPlayers);
        }
      });
    });

    return players;
  } catch (err) {
    return { error: err };
  }
};

const createKlPlayersCompetitionsStats = async (competitionIds) => {
  try {
    const players = await new Promise((resolve) => {
      mongoose.connect(LOCAL_MONGO_URI).then(async () => {
        for (const competitionId of competitionIds) {
          console.info("creating kl players competition stats", competitionId);
          const playerIds = await KlMatchPlayers.find({
            competitionId,
          }).distinct("playerId");
          const players = await KlPlayers.find({
            playerId: { $in: playerIds },
          });
          if (players.length !== playerIds.length) {
            console.info(
              "got players",
              players.length,
              "got playerIds",
              playerIds.length
            );
          }
          for (const player of players) {
            const { playerId } = player;
            const matchIds = await KlMatchPlayers.find({
              playerId,
              competitionId,
            }).distinct("matchId");
            for (const matchId of matchIds) {
              const actions = await KlRawActions.find({
                matchId,
              });
              const matchPlayer = await KlMatchPlayers.findOne({
                playerId,
                matchId,
              });
              const matchStats = {
                playerId,
                competitionId,
                matchId,
                teamId: matchPlayer.teamId,
                started: ["A", "D"].includes(
                  matchPlayer.divisionLabel.substring(4, 5) ? 1 : 0
                ),
                subbedIn: actions.reduce(
                  (acc, val) => acc + (val.playerInId === playerId ? 1 : 0),
                  0
                ),
                subbedOut: actions.reduce(
                  (acc, val) => acc + (val.playerOutId === playerId ? 1 : 0),
                  0
                ),
                timeOnPitch: getPlayerTimeOnPitch(actions, playerId),
                ...createShotsObjects(
                  actions.filter((a) => a.shootingPlayerId === playerId)
                ),
              };
              player.matchesStats = player.matchesStats
                ? [
                    ...player.matchesStats.filter((m) => m.matchId !== matchId),
                    matchStats,
                  ]
                : [matchStats];
              await player.save();
            }
          }
        }
        resolve(true);
      });
    });
    return players;
  } catch (err) {
    console.error({ error: err });
  }
};

module.exports = {
  getAllPlayersFromKlRawLines,
  getAllMatchPlayersFromKlRawLines,
  createKlPlayersCompetitionsStats,
};
