const { LOCAL_MONGO_URI } = require("../connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
// eslint-disable-next-line no-unused-vars
const colors = require("colors");

const WkCompetitions = require("../../models/wk/wkCompetitions");

const KlRawLines = require("../../models/kl/klRawLines");

const KlMatchPlayers = require("../../models/kl/klMatchPlayers");
const KlRawActions = require("../../models/kl/rawActions");
const WkTeams = require("../../models/wk/wkTeams");
const WkMatches = require("../../models/wk/wkMatches");

const {
  getWkMatchFromKlLines,
  getISOWeekNumber,
  addDivisionIdsToActions,
  auditMatch,
  getReversedMatchPlayers,
  compareDates,
  fixShootingPlayerInWrongDivision,
} = require("./klHelperFunctions");

const setWkMatchIdInRawLines = async (competitionIds) => {
  try {
    const result = await new Promise((resolve) => {
      mongoose.connect(LOCAL_MONGO_URI).then(async () => {
        const teams = await WkTeams.find();
        const setUpLines = await KlRawLines.find({
          opstelling: "PLOEG",
          competitionId: { $in: competitionIds },
        });
        const matches = await WkMatches.find({
          competitionId: { $in: competitionIds },
        });
        for (const setUpLine of setUpLines) {
          const { competitionId, competitionMatchIndex } = setUpLine;

          const klLines = await KlRawLines.find({
            competitionMatchIndex,
            competitionId,
          });
          const matchStartLine = klLines.find(
            (l) => l.aktieomschrijving === "START WEDSTRIJD"
          );
          const matchDate = new Date(matchStartLine.absoluut);
          const homeTeamName = setUpLine.speler
            .split("/")[0]
            .replace("The ", "");
          const awayTeamName = setUpLine.tegenstander
            .split("/")[0]
            .replace("The ", "");
          const homeTeam = teams.find((t) => t.teamName === homeTeamName);
          const awayTeam = teams.find((t) => t.teamName === awayTeamName);
          const match = matches.find(
            (m) =>
              [m.homeTeamId, m.awayTeamId].includes(homeTeam.teamId) &&
              [m.homeTeamId, m.awayTeamId].includes(awayTeam.teamId) &&
              compareDates(matchDate, m.date)
          );
          if (!homeTeam || !awayTeam) {
            console.error(setUpLine);
            throw new Error("cannot match team");
          }
          const startTeamId =
            matchStartLine.opstelling === "AANVAL"
              ? match.homeTeamId
              : match.awayTeamId;

          await WkMatches.findOneAndUpdate(
            { _id: match._id },
            {
              $set: {
                startTeamId,
                hasKlData: true,
              },
            }
          );

          await KlRawLines.updateMany(
            {
              competitionMatchIndex,
              competitionId,
            },
            {
              $set: {
                matchId: match.matchId,
              },
            }
          );
        }
        resolve(true);
      });
    });
    return result;
  } catch (err) {
    return { error: err };
  }
};

const createTeamsFromKlRawLines = async () => {
  const teamObjects = await new Promise((resolve) => {
    mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const setUpLines = await KlRawLines.find({ opstelling: "PLOEG" });
      const teamObjects = [];
      setUpLines.forEach((line) => {
        const { competitionId, speler, tegenstander } = line;
        const homeTeamName = speler.trim().split("/")[0];
        if (!teamObjects.find((t) => t.teamName === homeTeamName)) {
          teamObjects.push({ competitionId, teamName: homeTeamName });
        }
        const awayTeamName = tegenstander.trim().split("/")[0];
        if (!teamObjects.find((t) => t.teamName === awayTeamName)) {
          teamObjects.push({ competitionId, teamName: awayTeamName });
        }
      });
      for (const teamObject of teamObjects) {
        switch (teamObject.teamUrl) {
          case "dos-46": {
            teamObject.logoIdentifier = "DO";
            teamObject.logoDimensions = {
              width: 60,
              height: 60,
            };
            teamObject.colour = "red";
            teamObject.textColour = "white";
            teamObject.leagueId = "kl";
            teamObject.new = true;
            teamObject.teamId = 31018;
            break;
          }
          case "kcc": {
            teamObject.logoIdentifier = "KCC";
            teamObject.logoDimensions = {
              width: 52,
              height: 60,
            };
            teamObject.colour = "rgb(102, 188, 235)";
            teamObject.textColour = "white";
            teamObject.leagueId = "kl";
            teamObject.new = true;
            teamObject.teamId = 32473;
            break;
          }
          case "avanti": {
            teamObject.logoIdentifier = "AV";
            teamObject.logoDimensions = {
              width: 90,
              height: 60,
            };
            teamObject.colour = "blue";
            teamObject.textColour = "white";
            teamObject.leagueId = "kl";
            teamObject.new = true;
            teamObject.teamId = 99202301;

            break;
          }
          case "deetossnel": {
            teamObject.logoIdentifier = "DeetosSnel";
            teamObject.logoDimensions = {
              width: 60,
              height: 60,
            };
            teamObject.colour = "red";
            teamObject.textColour = "white";
            teamObject.leagueId = "kl";
            teamObject.new = true;
            teamObject.teamId = 99202302;
            break;
          }
          case "unitas": {
            teamObject.logoIdentifier = "Unitas";
            teamObject.logoDimensions = {
              width: 48,
              height: 60,
            };
            teamObject.colour = "orange";
            teamObject.textColour = "white";
            teamObject.leagueId = "kl";
            teamObject.new = true;
            teamObject.teamId = 99202303;
            break;
          }
          default:
        }
        if (teamObject.new) {
          await WkTeams.findOneAndReplace(
            { teamId: teamObject.teamId },
            teamObject,
            { upsert: true }
          );
        }
      }

      resolve(teamObjects);
    });
  });

  return teamObjects;
};

const auditShootingPlayers = async (competitionIds) => {
  const { problems } = await new Promise((resolve) => {
    mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const matches = await WkMatches.find({
        competitionId: { $in: competitionIds },
      }).sort({ matchId: 1 });
      const problems = [];
      for (const match of matches) {
        const matchPlayers = await KlMatchPlayers.find({
          matchId: match.matchId,
        });
        const actions = await KlRawActions.find({
          matchId: match.matchId,
        });
        const { shouldReverse, matchProblems } = auditMatch({
          actions,
          matchPlayers,
          match,
        });
        if (matchProblems.length) {
          if (shouldReverse) {
            console.info("reversing ", match.matchId);
            const reversedPlayers = getReversedMatchPlayers(matchPlayers);
            for (const player of reversedPlayers) {
              await KlMatchPlayers.replaceOne({ _id: player._id }, player);
            }
            const matchActions = await KlRawActions.find({
              matchId: match.matchId,
            });
            const updatedMatchActions = addDivisionIdsToActions({
              actions: matchActions,
              players: reversedPlayers,
            });
            for (const action of updatedMatchActions) {
              await KlRawActions.replaceOne({ _id: action._id }, action);
            }
            const fixedMatchActions = fixShootingPlayerInWrongDivision({
              actions: updatedMatchActions,
            });
            for (const action of fixedMatchActions) {
              await KlRawActions.replaceOne({ _id: action._id }, action);
            }
          } else {
            const shootingPlayerDivisionIds = matchProblems
              .map((m) => m.shootingPlayerDivisionId)
              .reduce(
                (acc, val) => (acc.includes(val) ? acc : [...acc, val]),
                []
              );
            console.error(
              match.matchId,
              "problems",
              matchProblems.length,
              shootingPlayerDivisionIds
            );
            problems.push({
              matchId: match.matchId,
              matchProblems,
            });
            const fixedMatchActions = fixShootingPlayerInWrongDivision({
              actions,
            });
            for (const action of fixedMatchActions) {
              await KlRawActions.replaceOne({ _id: action._id }, action);
            }
          }
        }
      }
      resolve({ problems });
    });
  });

  return { problems };
};

const createMatchesFromKlRawLines = async (competitionIds) => {
  const newMatches = await new Promise((resolve) => {
    mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const competitions = await WkCompetitions.find({
        competitionId: { $in: competitionIds },
      });
      const setUpLines = await KlRawLines.find({
        opstelling: "PLOEG",
        competitionId: { $in: competitionIds },
      });
      const teams = await WkTeams.find();
      const matches = [];
      for (const line of setUpLines) {
        const { competitionId, aktieomschrijving, competitionMatchIndex } =
          line;
        const competition = competitions.find(
          (c) => c.competitionId === competitionId
        );
        const klLines = await KlRawLines.find({
          competitionMatchIndex,
          competitionId,
        });
        const match = getWkMatchFromKlLines({
          klLines,
          competitionId,
          competitionName: competition.competitionName,
          wkMatchId: parseInt(aktieomschrijving),
          leagueId: "kl",
          teams,
        });
        matches.push(match);
        await KlRawLines.updateMany(
          {
            competitionMatchIndex,
            competitionId,
          },
          {
            $set: {
              leagueId: match.leagueId,
              matchId: match.matchId,
            },
          }
        );
      }
      const weekNumbers = matches
        .map((m) => getISOWeekNumber(m.date))
        .reduce((acc, val) => (acc.includes(val) ? acc : [...acc, val]), []);

      const matchRounds = [
        ...weekNumbers.filter((n) => n > 20).sort((a, b) => (b > a ? -1 : 1)),
        ...weekNumbers.filter((n) => n < 21).sort((a, b) => (b > a ? -1 : 1)),
      ];
      for (const match of matches) {
        match.matchRound = matchRounds.indexOf(getISOWeekNumber(match.date));
        match.matchRoundTitle = `Round ${matchRounds
          .indexOf(getISOWeekNumber(match.date))
          .toString()}`;
        match.hasKlData = true;
        await WkMatches.findOneAndReplace(
          { competitionId: match.competitionId, matchId: match.matchId },
          match,
          { upsert: true }
        );
      }

      resolve(matches);
    });
  });

  return [...newMatches];
};

module.exports = {
  createTeamsFromKlRawLines,
  createMatchesFromKlRawLines,
  auditShootingPlayers,
  setWkMatchIdInRawLines,
};
