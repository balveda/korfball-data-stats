const { LOCAL_MONGO_URI } = require("../connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
// eslint-disable-next-line no-unused-vars
const colors = require("colors");

const KlRawLines = require("../../models/kl/klRawLines");

const KlMatchPlayers = require("../../models/kl/klMatchPlayers");
const KlRawActions = require("../../models/kl/rawActions");

const WkMatchPlayers = require("../../models/wk/wkMatchPlayers");
const WkMatches = require("../../models/wk/wkMatches");

const {
  addDivisionIdsToActions,
  formatAndMapKlPlayerNameToPlayerUrl,
  addSpaceBeforeCapital,
  cleanKlLines,
} = require("./klHelperFunctions");

const { aktieObjects, commandObjects } = require("./klCommandsData");

const createAllRawActions = async (competitionIds) => {
  try {
    const result = await new Promise((resolve) => {
      mongoose.connect(LOCAL_MONGO_URI).then(async () => {
        let countActions = 0;
        let actions;
        const matches = await WkMatches.find({
          competitionId: { $in: competitionIds },
        }).sort({ matchId: 1 });
        for (const match of matches) {
          if (match.leagueId === "kl") {
            const players = await KlMatchPlayers.find({
              matchId: match.matchId,
            });
            actions = await createMatchRawActions({
              match,
              players,
            });
          } else {
            const rawWkPlayers = await WkMatchPlayers.find({
              matchId: match.matchId,
            });
            const players = rawWkPlayers.map((p) => p.toObject());

            actions = await createMatchRawActions({
              match,
              players,
            });
          }
          countActions = countActions + actions.length;
        }
        resolve(countActions);
      });
    });
    return result;
  } catch (err) {
    return { error: err };
  }
};

const createMatchRawActions = async ({ match, players }) => {
  try {
    const result = await new Promise((resolve) => {
      mongoose.connect(LOCAL_MONGO_URI).then(async () => {
        const { matchId, competitionId, homeTeamId, awayTeamId, startTeamId } =
          match;
        await KlRawActions.deleteMany({ matchId });
        const klLines = await KlRawLines.find({
          $or: [{ competitionMatchIndex: matchId }, { matchId: matchId }],
          optelveld: 1,
        });
        const klLinesOnPitch = cleanKlLines(klLines);
        let homeScore = 0;
        let awayScore = 0;
        let matchPeriod = 1;
        let periodStartTime = 0;
        const firstPassActions = [];
        const playersMissing = [];
        const spelersMissing = [];
        klLinesOnPitch.forEach((line, index) => {
          const action = {
            matchId,
            competitionId,
            matchPeriod,
            homeTeamId,
            awayTeamId,
            startTeamId,
            aktienummer: line.aktienummer,
            opstelling: line.opstelling,
            tijdtotaal: line.tijdtotaal,
          };

          if (index === klLinesOnPitch.length - 1) {
            action.matchComplete = true;
          }

          action.attackTeam = line.opstelling === "AANVAL" ? "home" : "away";
          action.attackTeamId =
            line.opstelling === "AANVAL" ? match.homeTeamId : match.awayTeamId;
          action.defenceTeam = line.opstelling === "AANVAL" ? "away" : "home";
          action.defenceTeamId =
            line.opstelling === "AANVAL" ? match.awayTeamId : match.homeTeamId;

          if (line.speler) {
            const player = players.find(
              (p) =>
                p.playerUrl === formatAndMapKlPlayerNameToPlayerUrl(line.speler)
            );
            if (!player) {
              if (
                !["GROENE KAART", "GELE KAART", "RODE KAART"].includes(
                  line.aktieomschrijving
                )
              ) {
                if (!spelersMissing.includes(line.speler)) {
                  spelersMissing.push("speler", line.speler);
                }
              }
            } else {
              action.homePlayerId = player.playerId;
            }
          }
          if (line.tegenstander) {
            const player = players.find(
              (p) =>
                p.playerUrl ===
                formatAndMapKlPlayerNameToPlayerUrl(line.tegenstander)
            );
            if (!player) {
              if (
                !["GROENE KAART", "GELE KAART", "RODE KAART"].includes(
                  line.aktieomschrijving
                )
              ) {
                if (!spelersMissing.includes(line.tegenstander)) {
                  spelersMissing.push(line.tegenstander);
                }
              }
            } else {
              action.awayPlayerId = player.playerId;
            }
          }
          const aktieObject = aktieObjects.find(
            (o) => o.aktnummer === line.aktnummer
          );
          if (!aktieObject) {
            console.error(`${line.aktieomschrijving} | ${line.aktnummer}`);
            throw new Error("cannot find aktieObject");
          }
          action.aktieObject = aktieObject;
          action.actionType = aktieObject.actionType;
          if (aktieObject.parentActionType) {
            action.parentActionType = aktieObject.parentActionType;
          }

          action.comment = `${line.aktieomschrijving} | ${line.aktnummer}`;

          const matchStartLine = klLines.find(
            (l) => l.aktieomschrijving === "START WEDSTRIJD"
          );
          const matchStartDateTime = new Date(matchStartLine.absoluut);
          if (line.absoluut) {
            const actionDateTime = new Date(line.absoluut);
            action.elapsedSeconds =
              (actionDateTime.getTime() - matchStartDateTime.getTime()) / 1000;
          }
          action.matchTime = line.tijdtotaal;
          action.matchTimeInPeriod = action.matchTime - periodStartTime;
          if (action.actionType === "startPeriod") {
            action.startOfPeriod = 1;
            matchPeriod++;
          }
          if (action.actionType === "endPeriod") {
            action.endOfPeriod = 1;
            periodStartTime = action.matchTime;
          }
          switch (action.actionType) {
            case "shot": {
              action.shootingPlayerId =
                action.attackTeam === "home"
                  ? action.homePlayerId
                  : action.awayPlayerId;
              action.teamId =
                action.attackTeam === "home"
                  ? action.attackTeamId
                  : action.defenceTeamId;
              action.shot = 1;
              action.shotType = aktieObject.shotType;

              const shootingPlayer = players.find(
                (p) => p.playerId === action.shootingPlayerId
              );
              if (!shootingPlayer) {
                if (!playersMissing.includes(action.shootingPlayerId)) {
                  playersMissing.push(action.shootingPlayerId);
                }
              } else {
                action.playerGender = shootingPlayer.playerGender;
                action.playerName = shootingPlayer.playerName;
              }
              if (aktieObject.goal) {
                action.goal = 1;
                if (action.attackTeam === "home") {
                  homeScore++;
                  if (!line.doelpuntenvoor) {
                    console.error(line);
                    throw new Error(
                      `there was a home goal but not doelpuntenvoor`
                    );
                  }
                } else {
                  awayScore++;
                  if (!line.doelpuntentegen) {
                    console.error(line);
                    throw new Error(
                      `there was a away goal but not doelpuntentegen`
                    );
                  }
                }
              }
              break;
            }
            case "whistle": {
              const whistleType = action.aktieObject.whistleType;
              if (!["penalty", "freePass"].includes(whistleType)) {
                action.actionType = null;
              }
              break;
            }
            case "ballOver": {
              if (line.opstelling !== klLinesOnPitch[index + 1].opstelling) {
                action.actionType = null;
              }
              break;
            }
            case "steal": {
              action.actionType = null;
              break;
            }

            default:
          }
          action.homeScore = homeScore;
          action.awayScore = awayScore;
          firstPassActions.push(action);
        });

        const actions = firstPassActions;
        let attackIndex = 1;
        actions.map((action, index) => {
          action.actionIndex = index;
          const isNewAttack =
            index > 0 && action.opstelling !== actions[index - 1].opstelling;
          if (isNewAttack) {
            attackIndex++;
          }
          action.addToMatchTime =
            index === 0 ? 0 : action.matchTime - actions[index - 1].matchTime;
          action.attackIndex = attackIndex;
          action.lastActionOfAttack =
            index === actions.length - 1 ||
            (index < actions.length - 1 &&
              action.opstelling !== actions[index + 1].opstelling);

          if (
            action.actionType === "substitution" &&
            action.aktieObject.subIn
          ) {
            const subOutAction = actions[index - 1];
            if (action.aktieObject.substitutionTeam === "home") {
              action.substitutionTeamId = action.homeTeamId;
              action.playerInId = action.homePlayerId;
              action.playerOutId = subOutAction.homePlayerId;
              const playerOut = players.find(
                (p) => p.playerId === action.playerOutId
              );
              if (!playerOut) {
                if (!playersMissing.includes(action.shootingPlayerId)) {
                  playersMissing.push(action.playerOutId);
                }
              } else {
                action.substitutionGender = playerOut.playerGender;
              }
            } else {
              action.substitutionTeamId = action.awayTeamId;
              action.playerInId = action.awayPlayerId;
              action.playerOutId = subOutAction.awayPlayerId;
              const playerOut = players.find(
                (p) => p.playerId === action.playerOutId
              );
              if (!playerOut) {
                if (!playersMissing.includes(action.shootingPlayerId)) {
                  playersMissing.push(action.playerOutId);
                }
              } else {
                action.substitutionGender = playerOut.playerGender;
              }
            }
          }

          return action;
        });

        let shotNumberInThisAttack = 1;
        let attackStartTime = 0;
        actions.map((action, index) => {
          if (index === 0) {
            action.startAttackIndex = 1;
          }
          if (action.actionType === "shot") {
            action.shotNumberInThisAttack = shotNumberInThisAttack;
            shotNumberInThisAttack++;
          }
          action.currentAttackTime = action.tijdtotaal - attackStartTime;
          if (action.lastActionOfAttack) {
            shotNumberInThisAttack = 1;
            const isGoalInThisAttack = actions
              .filter((a) => a.attackIndex === action.attackIndex)
              .find((a) => a.goal);
            if (!isGoalInThisAttack) {
              action.startAttackIndex = action.attackIndex + 1;
              attackStartTime = action.tijdtotaal;
            }
          }
          const isNewAttack =
            index > 0 && action.opstelling !== actions[index - 1].opstelling;
          const isGoalInLastAttack = actions
            .filter((a) => a.attackIndex === action.attackIndex - 1)
            .find((a) => a.goal);
          if (isNewAttack && isGoalInLastAttack) {
            action.startAttackIndex = action.attackIndex;
            action.currentAttackTime = action.tijdtotaal - attackStartTime;
            attackStartTime = action.tijdtotaal;
          }
          return action;
        });

        const saveActions = addDivisionIdsToActions({ actions, players });
        await KlRawActions.insertMany(saveActions);
        if (playersMissing.length) {
          console.error("playerIds", match.matchId, playersMissing);
        }
        if (spelersMissing.length) {
          console.error("spelers", match.matchId, spelersMissing);
        }

        resolve(actions);
      });
    });

    return result;
  } catch (err) {
    return { error: err };
  }
};

const showCommands = () => {
  commandObjects.forEach((obj) => {
    const {
      command,
      acceptedArgument,
      confirmationQuestion,
      helpMessage,
      includes,
      exceptions,
    } = obj;
    console.info("command".gray, command.yellow, " || ", helpMessage());
    if (acceptedArgument) {
      console.info("argument".gray, acceptedArgument);
    }
    if (exceptions) {
      console.info(
        "baseExceptions".gray,
        exceptions({ args: [] }).join("/").green
      );
    }
    if (includes) {
      console.info("includes".gray, includes({ args: [] }).join("/").green);
    }
    if (confirmationQuestion) {
      console.info("confirm".gray, confirmationQuestion({ args: [] }));
    }
    console.info(" ");
  });
};

const summary = () => {
  commandObjects.forEach((obj) => {
    console.info(obj.command.blue, " ", addSpaceBeforeCapital(obj.command));
  });
};

module.exports = {
  createAllRawActions,
  showCommands,
  summary,
};
