// eslint-disable-next-line no-unused-vars
const colors = require("colors");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);

const {
  createTeamsFromKlRawLines,
  createMatchesFromKlRawLines,
  auditShootingPlayers,
  setWkMatchIdInRawLines,
} = require("./klImportFunctions");

const {
  getAllMatchPlayersFromKlRawLines,
  getAllPlayersFromKlRawLines,
  createKlPlayersCompetitionsStats,
} = require("./klImportFunctionsPlayers");

const {
  createAllRawActions,
  showCommands,
  summary,
} = require("./klImportFunctionsActions");

const { createKlDivisions } = require("./klImportFunctionsDivisions");

const { commandObjects } = require("./klCommandsData");

const { handleConfirmation } = require("./klHelperFunctions");

(async function example() {
  try {
    let subCommands = [];
    let confirmationQuestion;
    const args = process.argv;
    const parameters = args.slice(2).map((p) => p.toLowerCase());
    let commandObject = commandObjects.find(
      (c) => c.command.toLowerCase() === "summary"
    );
    if (parameters.length > 0) {
      commandObject = commandObjects.find(
        (c) => c.command.toLowerCase() === parameters[0].toLowerCase()
      );
    } else {
      if (parameters.length === 0) {
        console.log("no command entered".red, "showing commands summary");
      }
    }
    if (commandObject) {
      subCommands = commandObject.subCommands;
      confirmationQuestion = commandObject.confirmationQuestion;

      if (confirmationQuestion) {
        const ok = await handleConfirmation({
          question: confirmationQuestion({ args: args ? args : [] }),
        });
        if (!ok) {
          throw new Error(`operation cancelled`.red);
        }
      }
    } else {
      throw new Error(`Command not recognised ${process.argv[2]}`.red);
    }
    // const allCompetitionIds = [112, 2018, 2019, 2023]
    const competitionIds = [2019, 2023];

    for (const command of subCommands) {
      switch (command.toLowerCase()) {
        case "createklplayerscompetitionsstats": {
          console.log("creating kl players competition stats");
          const result = await createKlPlayersCompetitionsStats(competitionIds);
          if (result.error) {
            console.log(result.error);
            throw new Error(`Problem creating kl players competition stats`);
          }
          console.log(`returned ${result}`);
          break;
        }
        case "createkldivisions": {
          console.log("creating kl divisions");
          const result = await createKlDivisions(competitionIds);
          if (result.error) {
            console.log(result.error);
            throw new Error(`Problem creating kl divisions`);
          }
          console.log(`returned ${result.length} records`);
          break;
        }
        case "setwkmatchidinrawlines": {
          console.log("setting wk matchId in kl raw");
          const result = await setWkMatchIdInRawLines(competitionIds);
          if (result.error) {
            console.log(result.error);
            throw new Error(`Problem checking wk data againt kl raw`);
          }
          console.log(`returned ${result}`);
          break;
        }
        case "auditshootingplayers": {
          console.log("auditing shooting players");
          const result = await auditShootingPlayers(competitionIds);
          if (result.error) {
            console.log(result.error);
            throw new Error(`Problem auditing shooting players`);
          }
          console.log("auditing again");
          const newResult = await auditShootingPlayers(competitionIds);
          if (newResult.error) {
            console.log(result.error);
            throw new Error(`Problem re-auditing shooting players`);
          }
          newResult.problems.forEach((problem) => {
            console.table(problem.matchProblems);
          });
          if (newResult.problems.length === 0) {
            console.log("No problems");
          }
          console.log("audit check after re-auditing complete");
          break;
        }
        case "getallplayersfromklrawlines": {
          console.log("getting all players");
          const result = await getAllPlayersFromKlRawLines(competitionIds);
          if (result.error) {
            console.log(result.error);
            throw new Error(`Problem getting all players`);
          }
          console.log(`returned ${result.length} records`);
          break;
        }
        case "getallmatchplayersfromklrawlines": {
          console.log("getting match players");
          const result = await getAllMatchPlayersFromKlRawLines(competitionIds);
          if (result.error) {
            throw new Error(`Problem getting match players  ${result.error} `);
          }
          console.log(`returned ${result.length} records`);
          break;
        }
        case "createallrawactions": {
          console.log("creating raw actions");
          const result = await createAllRawActions(competitionIds);
          if (result.error) {
            console.log(result.error);
            throw new Error(`Problem creating all raw actions`);
          }
          console.log(`returned ${result}`);
          break;
        }
        case "creatematchesfromklraw": {
          console.log("creating matches from kl raw");
          const result = await createMatchesFromKlRawLines(competitionIds);
          console.log(`returned ${result.length} records`);
          break;
        }
        case "createteamsfromklraw": {
          console.log("creating teams from kl raw");
          const result = await createTeamsFromKlRawLines();
          console.log(`returned ${result.length} records`);
          break;
        }
        case "showcommands": {
          showCommands();
          break;
        }
        case "summary": {
          summary();
          break;
        }

        default: {
          throw new Error(`Command not recognised ${command}`.red);
        }
      }
    }
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();
