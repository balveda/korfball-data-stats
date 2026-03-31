const { LOCAL_MONGO_URI } = require("../connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
// eslint-disable-next-line no-unused-vars
const colors = require("colors");

const KlRawActions = require("../../models/kl/rawActions");

const KlDivisions = require("../../models/kl/klDivisions");
const KlPlayers = require("../../models/kl/klPlayers");
const WkMatches = require("../../models/wk/wkMatches");

const { allDivisionKeys } = require("./klCommandsData");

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

const getShotsInAttack = (actions, attackIndex) => {
  return actions.reduce((acc, val) => {
    return (val.attackIndex === attackIndex) & val.shot ? acc + 1 : acc;
  }, 0);
};

const createAttacksObject = (actions) => {
  const statsObject = {};
  const goals = actions.reduce((acc, val) => (val.goal ? acc + 1 : acc), 0);
  const shots = actions.reduce((acc, val) => (val.shot ? acc + 1 : acc), 0);
  statsObject.numberOfAttacks = actions.reduce((acc, val) => {
    return val.lastActionOfAttack ? acc + 1 : acc;
  }, 0);
  statsObject.attackSuccess = statsObject.numberOfAttacks
    ? goals / statsObject.numberOfAttacks
    : 0;
  statsObject.timeInAttack = actions.reduce((acc, val) => {
    return val.lastActionOfAttack ? acc + val.currentAttackTime : acc;
  }, 0);
  statsObject.averageAttackDuration = statsObject.numberOfAttacks
    ? statsObject.timeInAttack / statsObject.numberOfAttacks
    : 0;
  statsObject.shotsPerAttack = statsObject.numberOfAttacks
    ? shots / statsObject.numberOfAttacks
    : 0;
  const divisionAttacks = actions.filter((a) => a.lastActionOfAttack);
  statsObject.attacksWithNoShots = divisionAttacks.reduce((acc, val) => {
    const attackShots = getShotsInAttack(divisionAttacks, val.attackIndex);
    return attackShots === 0 ? acc + 1 : acc;
  }, 0);
  return statsObject;
};

function sumArrayObjects(array, excludeKeys = []) {
  return array.reduce((sums, obj) => {
    for (const key in obj) {
      if (
        Object.prototype.hasOwnProperty.call(obj, key) &&
        !excludeKeys.includes(key)
      ) {
        // eslint-disable-next-line no-prototype-builtins
        if (sums.hasOwnProperty(key)) {
          sums[key] += obj[key];
        } else {
          sums[key] = obj[key];
        }
      }
    }
    return sums;
  }, {});
}

const createKlDivisions = async (competitionIds) => {
  try {
    const result = await new Promise((resolve) => {
      mongoose.connect(LOCAL_MONGO_URI).then(async () => {
        const allDivisionIds = [];
        const allPlayers = await KlPlayers.find();
        for (const competitionId of competitionIds) {
          const matches = await WkMatches.find({
            competitionId,
          });

          for (const match of matches) {
            const divisionIds = [];
            const actions = await KlRawActions.find({ matchId: match.matchId });
            for (const action of actions) {
              for (const divisionKey of allDivisionKeys) {
                if (!divisionIds.includes(action[divisionKey])) {
                  divisionIds.push(action[divisionKey]);
                }
              }
            }
            for (const divisionId of divisionIds) {
              if (!allDivisionIds.includes(divisionId)) {
                allDivisionIds.push(divisionId);
              }
            }
          }
          console.info("first pass got allDivisionIds", allDivisionIds.length);
          for (const divisionId of allDivisionIds) {
            const query = {
              competitionId,
              $or: allDivisionKeys.map((key) => ({ [key]: divisionId })),
            };
            const matchIds = await KlRawActions.find(query).distinct("matchId");
            const matchesStats = [];
            let allShotsStreak = "";
            let openShotsStreak = "";
            const divisionMatches = matches.filter((m) =>
              matchIds.includes(m.matchId)
            );
            for (const match of divisionMatches) {
              const attackActions = await KlRawActions.find({
                attackDivisionId: divisionId,
                matchId: match.matchId,
              });
              const defenceActions = await KlRawActions.find({
                defenceDivisionId: divisionId,
                matchId: match.matchId,
              });
              if (attackActions.length || defenceActions.length) {
                const matchStats = {
                  divisionId,
                  matchId: match.matchId,
                  competitionId: match.competitionId,
                  teamId: attackActions.length
                    ? attackActions[0].attackTeamId
                    : defenceActions[0].defenceTeamId,
                  attack: {
                    ...createShotsObject(attackActions),
                    ...createAttacksObject(attackActions),
                  },
                  defence: {
                    ...createShotsObject(defenceActions),
                    ...createAttacksObject(defenceActions),
                  },
                };
                allShotsStreak += attackActions
                  .filter((a) => a.shot)
                  .map((a) => (a.goal ? 1 : 0))
                  .join("");
                openShotsStreak += attackActions
                  .filter((a) => a.shot)
                  .filter((a) => !["penalty, freePass"].includes(a.shotType))
                  .map((a) => (a.goal ? 1 : 0))
                  .join("");
                matchesStats.push(matchStats);
              } else {
                console.error(divisionId, match.matchId, "no actions");
              }
            }
            const competitionStats = {
              attack: sumArrayObjects(
                matchesStats.map((m) => m.attack),
                [
                  "attackSuccess",
                  "shotGoalRatio",
                  "averageAttackDuration",
                  "shotsPerAttack",
                ]
              ),
              defence: sumArrayObjects(
                matchesStats.map((m) => m.defence),
                [
                  "attackSuccess",
                  "shotGoalRatio",
                  "averageAttackDuration",
                  "shotsPerAttack",
                ]
              ),
            };
            competitionStats.attack = {
              ...competitionStats.attack,
              attackSuccess: competitionStats.attack.numberOfAttacks
                ? competitionStats.attack.goals /
                  competitionStats.attack.numberOfAttacks
                : 0,
              shotGoalRatio: competitionStats.attack.shots
                ? competitionStats.attack.goals / competitionStats.attack.shots
                : 0,
              averageAttackDuration: competitionStats.attack.numberOfAttacks
                ? competitionStats.attack.timeInAttack /
                  competitionStats.attack.numberOfAttacks
                : 0,
              shotsPerAttack: competitionStats.attack.numberOfAttacks
                ? competitionStats.attack.shots /
                  competitionStats.attack.numberOfAttacks
                : 0,
            };
            competitionStats.defence = {
              ...competitionStats.defence,
              attackSuccess: competitionStats.defence.numberOfAttacks
                ? competitionStats.defence.goals /
                  competitionStats.defence.numberOfAttacks
                : 0,
              shotGoalRatio: competitionStats.defence.shots
                ? competitionStats.defence.goals /
                  competitionStats.defence.shots
                : 0,
              averageAttackDuration: competitionStats.defence.numberOfAttacks
                ? competitionStats.defence.timeInAttack /
                  competitionStats.defence.numberOfAttacks
                : 0,
              shotsPerAttack: competitionStats.defence.numberOfAttacks
                ? competitionStats.defence.shots /
                  competitionStats.defence.numberOfAttacks
                : 0,
            };
            const divisionPlayerIds = divisionId
              .slice(1, -1)
              .split("-")
              .map((p) => parseInt(p));
            const players = [];
            for (const playerId of divisionPlayerIds) {
              const divisionPlayerStats = await getPlayerDivisionStats({
                playerId,
                competitionId,
                divisionId,
              });
              const checkPlayer = allPlayers.find(
                (p) => p.playerId === playerId
              );
              if (!checkPlayer) {
                console.error(
                  competitionId,
                  "cannnot find",
                  playerId,
                  divisionId
                );
              } else {
                divisionPlayerStats.playerName = checkPlayer.playerName;
                players.push(divisionPlayerStats);
              }
            }
            console.info(competitionId, divisionId, "players", players.length);
            if (matchesStats.length) {
              const mongoKlDivision = await KlDivisions.findOne({ divisionId });
              if (mongoKlDivision) {
                mongoKlDivision.competitionsStats = [
                  ...mongoKlDivision.competitionsStats.filter(
                    (d) => d.competitionId !== competitionId
                  ),
                  {
                    competitionId,
                    matches: matchesStats.length,
                    ...competitionStats,
                  },
                ];
                mongoKlDivision.matchesStats = [
                  ...mongoKlDivision.matchesStats.filter(
                    (d) => d.competitionId !== competitionId
                  ),
                  ...matchesStats,
                ];
                mongoKlDivision.players = [
                  ...mongoKlDivision.players.filter(
                    (d) => d.competitionId !== competitionId
                  ),
                  ...players,
                ];
                mongoKlDivision.shotsStreak = [
                  ...mongoKlDivision.shotsStreak.filter(
                    (d) => d.competitionId !== competitionId
                  ),
                  {
                    competitionId,
                    teamId: matchesStats[0].teamId,
                    divisionId,
                    allShotsStreak,
                    openShotsStreak,
                  },
                ];
                await mongoKlDivision.save();
              } else {
                await KlDivisions.create({
                  divisionId,
                  teamId: matchesStats[0].teamId,
                  players,
                  competitionsStats: [
                    {
                      competitionId,
                      matches: matchesStats.length,
                      ...competitionStats,
                    },
                  ],
                  matchesStats,
                  shotsStreak: [
                    {
                      competitionId,
                      teamId: matchesStats[0].teamId,
                      divisionId,
                      allShotsStreak,
                      openShotsStreak,
                    },
                  ],
                });
              }
            }
          }
        }

        resolve(allDivisionIds);
      });
    });

    return result;
  } catch (err) {
    return { error: err };
  }
};

const getPlayerDivisionStats = async ({
  playerId,
  divisionId,
  competitionId,
}) => {
  const playerDivisionAttackActions = await KlRawActions.find({
    competitionId,
    attackDivisionId: divisionId,
    shootingPlayerId: playerId,
  });
  return {
    playerId,
    competitionId,
    ...createShotsObject(playerDivisionAttackActions),
  };
};

module.exports = {
  createKlDivisions,
};
