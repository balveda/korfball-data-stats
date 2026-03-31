const fs = require("fs");
// eslint-disable-next-line no-unused-vars
const colors = require("colors");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);

const {
  dumpFromLocalWithExceptions,
  dumpFromLocalSpecificCollections,
  uploadToAtlasFromLocalFolder,
  dumpAllFromLocal,
  showAllCollections,
  showCommands,
  summary,
  auditCompetitions,
  updateLeagueId,
} = require("./databaseFunctions");

const {
  updateAllLinkedPlayersData,
  updateChangedMatchesData,
  deleteWkPlayersAndCreate,
  processTaggedMatch,
  processAllTaggedMatches,
} = require("./fixDataFunctions");

const {
  getExceptions,
  handleConfirmation,
} = require("./databaseHelperFunctions");

const { commandObjects } = require("./mongoCommandsData");

(async function example() {
  try {
    let folderPathForUploadToAtlas;
    let subCommands = [];
    let exceptions;
    let includes;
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
      includes = commandObject.includes
        ? commandObject.includes({
            args: args ? args : [],
          })
        : null;
      console.log({ includes });
      exceptions = commandObject.exceptions
        ? commandObject.exceptions({
            args: args ? args : [],
          })
        : null;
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
        case "dumpfromlocalwithexceptions": {
          console.log({ exceptions });
          const result = await dumpFromLocalWithExceptions({
            exceptions,
          });
          if (result.error || result.moveFileError) {
            throw new Error(
              `Problem dumping from local to ${result.folderPath} ${result.error} ${result.moveFileError} `
            );
          }
          folderPathForUploadToAtlas = result.folderPath;
          break;
        }
        case "dumpallfromlocal": {
          const result = await dumpAllFromLocal();
          if (result.error || result.moveFileError) {
            throw new Error(
              `Problem dumping from local to ${result.folderPath} ${result.error} ${result.moveFileError} `
            );
          }
          console.log(`successfully dumped all data to ${result.folderPath}`);
          break;
        }
        case "showallcollections": {
          console.log("showing all collections");
          await showAllCollections(false);
          break;
        }
        case "auditcollections": {
          console.log("auditting collections");
          await showAllCollections(true);
          break;
        }
        case "dumplocalspecificcollections": {
          console.log("dumplocal", includes);
          if (!includes || !Array.isArray(includes) || includes.length === 0) {
            throw new Error(`No collections specified`);
          }
          const result = await dumpFromLocalSpecificCollections({
            collections: includes,
            folderPrefix: `${includes.join("_")}_`,
          });
          if (result.error || result.moveFileError) {
            throw new Error(
              `Problem dumping from local to ${result.folderPath} ${result.error} ${result.moveFileError} `
            );
          }
          folderPathForUploadToAtlas = result.folderPath;
          break;
        }
        case "uploadtoatlasfromlocalfolder": {
          if (!folderPathForUploadToAtlas) {
            if (
              process.argv[3] &&
              typeof process.argv[3] === "string" &&
              process.argv[3].includes("E:") &&
              fs.existsSync(process.argv[3])
            ) {
              folderPathForUploadToAtlas = process.argv[3];
            } else {
              throw new Error(
                `Trying to upload specific collections to Atlas but no local folder specified or found ${folderPathForUploadToAtlas}/${process.argv[3]}`
              );
            }
          }
          const { error, out, folderPath } = await uploadToAtlasFromLocalFolder(
            {
              folderPath: folderPathForUploadToAtlas,
            }
          );
          if (error) {
            throw new Error(
              `Problem dumping from local to ${folderPath} ${error} `
            );
          } else {
            console.log("upload to Atlas successful from", folderPath, out);
          }

          break;
        }
        case "showcommands": {
          console.log(getExceptions, typeof getExceptions);
          showCommands();
          break;
        }
        case "summary": {
          await updateLeagueId();
          summary();
          break;
        }
        case "processtaggedmatchdata": {
          if (!process.argv[3]) {
            throw new Error(`No matchId specified`);
          }
          if (process.argv[3] && typeof process.argv[3] === "string") {
            if (process.argv[3].trim().toLowerCase() === "all") {
              const result = await processAllTaggedMatches(false);
              console.log(`processed ${result}`);
            } else {
              const result = await processTaggedMatch({
                matchId: process.argv[3].trim(),
              });
              console.log(`processed ${result}`);
            }
          }

          break;
        }
        case "checkalllinkedplayersdata": {
          const result = await updateAllLinkedPlayersData(false);
          console.log(`checked ${result} linkedPlayers`);
          break;
        }
        case "updatealllinkedplayersdata": {
          const result = await updateAllLinkedPlayersData(true);
          console.log(result);
          break;
        }
        case "checkmatchesthathavechanged": {
          const result = await updateChangedMatchesData(false);
          console.log(result);
          break;
        }
        case "deletematchesthathavechanged": {
          const result = await updateChangedMatchesData(true);
          console.log(result);
          break;
        }
        case "deletewkplayersandcreate": {
          const result = await deleteWkPlayersAndCreate();
          console.log(result);
          break;
        }
        case "auditlatestcompetition": {
          const results = await auditCompetitions({ latest: true });
          for (const result of results) {
            console.log({ ...result, badMatches: result.badMatches });
          }
          break;
        }
        case "auditallcompetitions": {
          const result = await auditCompetitions({ latest: false });
          console.log(result);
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
