const mongoose = require("mongoose");
mongoose.set("strictQuery", true);

const {
  createWkDivisions,
  summary,
  createWkTeamsStats,
  processAllMatchesWkData,
  checkUniquePlayers,
} = require("./wkDataFunctions");

const { commandObjects } = require("./wkCommandsData");

const { handleConfirmation } = require("../mongo/databaseHelperFunctions");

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

    for (const command of subCommands) {
      switch (command.toLowerCase()) {
        case "checkuniqueplayers": {
          console.log("checking unique players");
          const result = await checkUniquePlayers({ update: false });
          if (result.error) {
            console.log(result.error);
            throw new Error(`Problem checking unique players`);
          }
          console.log(`returned ${result.length} records`);
          break;
        }
        case "checkuniqueplayersandupdate": {
          console.log("updating unique players");
          const result = await checkUniquePlayers({ update: true });
          if (result.error) {
            console.log(result.error);
            throw new Error(`Problem updating unique players`);
          }
          console.log(`returned ${result.length} records`);
          break;
        }
        case "processallmatcheswkdata": {
          console.log("processing all matches wk data");
          const result = await processAllMatchesWkData();
          if (result.error) {
            console.log(result.error);
            throw new Error(`Problem creating processing all matches wk data`);
          }
          console.log(`returned ${result.length} records`);
          break;
        }
        case "createwkteamsstats": {
          console.log("creating wk teams stats");
          const result = await createWkTeamsStats();
          if (result.error) {
            console.log(result.error);
            throw new Error(`Problem creating wk teams stats`);
          }
          console.log(`returned ${result.length} records`);
          break;
        }
        case "createwkdivisions": {
          console.log("creating wk divisions");
          const result = await createWkDivisions();
          if (result.error) {
            console.log(result.error);
            throw new Error(`Problem creating wk divisions`);
          }
          console.log(`returned ${result.length} records`);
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
