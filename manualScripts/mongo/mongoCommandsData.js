// eslint-disable-next-line no-unused-vars
const colors = require("colors");

const helperFunctions = require("./databaseHelperFunctions");

const baseExceptions = ["users", "import-statuses", "contact-messages"];

const wkMatchesDataCollections = [
  "wkActions",
  "wkCompetitions",
  "wkLinkedPlayers",
  "wkMatches",
  "wkMatchPlayers",
  "wkPlayers",
  "wkReferees",
  "wkTeams",
];

const collectionsObjects = [
  { model: "actions", collection: "actions" },
  { model: "commentaryMatches", collection: "commentarymatches" },
  { model: "commentaryMatchplayers", collection: "commentarymatchplayers" },
  { model: "commentaryTeams", collection: "commentaryteams" },
  { model: "commentators", collection: "commentators" },
  { model: "competitions", collection: "competitions" },
  { model: "contactMessages", collection: "contact-messages" },
  { model: "divisions", collection: "divisions" },
  { model: "importStatuses", collection: "import-statuses" },
  { model: "leagues", collection: "leagues" },
  { model: "matches", collection: "matches" },
  { model: "matchTags", collection: "matchtags" },
  { model: "players", collection: "players" },
  { model: "tagMatches", collection: "tagmatches" },
  { model: "teams", collection: "teams" },
  { model: "tempWkplayers", collection: "temp-wkplayers" },
  { model: "uniquePlayers", collection: "uniqueplayers" },
  { model: "users", collection: "users" },
  { model: "videoShorts", collection: "videoshorts" },
  { model: "wkActions", collection: "wkactions" },
  { model: "wkCompetitions", collection: "wkcompetitions" },
  { model: "wkHistoricalWkcMatches", collection: "wkHistoricalwkcmatches" },
  { model: "wkLinkedPlayers", collection: "wklinkedplayers" },
  { model: "wkMatches", collection: "wkmatches" },
  { model: "wkMatchPlayers", collection: "wkmatchplayers" },
  { model: "wkPlayers", collection: "wkplayers" },
  { model: "wkReferees", collection: "wkreferees" },
  { model: "klDivisions", collection: "kl-divisions" },
  { model: "klMatchPlayers", collection: "kl-matchplayers" },
  { model: "klPlayers", collection: "kl-players" },
  { model: "klRawActions", collection: "kl-raw-actions" },
];

const commandObjects = [
  // fullDumpAndUploadWithExceptions
  {
    command: "fullDumpAndUploadWithExceptions",
    subCommands: [
      "dumpfromlocalwithexceptions",
      "uploadtoatlasfromlocalfolder",
    ],
    exceptions: ({ args }) => helperFunctions.getExceptions({ args }),
    acceptedArgument: `modelNameOne/modelNameTwo ...`,
    helpMessage: () =>
      `Dump local, upload to Atlas. Add array as 3rd argument or will omit ` +
      `${baseExceptions.join("/")}`.green,
    confirmationQuestion: ({ args }) =>
      `Are you sure you want to upload **FULL** dump ${
        helperFunctions.getExceptions({ args }).length === 0
          ? `with no exceptions`
          : `but omit ` +
            helperFunctions.getExceptions({ args }).join("/").green
      }?`,
  },
  // dumpWkWatchesDataAndUpload
  {
    command: "dumpWkWatchesDataAndUpload",
    subCommands: [
      "dumplocalspecificcollections",
      "uploadtoatlasfromlocalfolder",
    ],
    includes: () =>
      collectionsObjects
        .filter((c) => wkMatchesDataCollections.includes(c.model))
        .map((c) => c.collection),
    helpMessage: () => `Dump ` + `wkMatchesData `.cyan + `and upload to Atlas`,
    confirmationQuestion: () =>
      `Are you sure you want to upload local ` +
      `wkMatchesData `.cyan +
      `to Atlas?`,
  },
  // dumpAndUploadSpecificCollections
  {
    command: "dumpAndUploadSpecificCollections",
    subCommands: [
      "dumplocalspecificcollections",
      "uploadtoatlasfromlocalfolder",
    ],
    includes: ({ args }) =>
      collectionsObjects
        .filter((c) =>
          args[3]
            ? args[3].trim().toLowerCase().split("/").includes(c.collection)
            : []
        )
        .map((c) => c.collection),

    acceptedArgument: `kl-raw-action/collection-two ...`,
    helpMessage: () => `Dump and upload specific collections`,
    confirmationQuestion: ({ args }) =>
      `Are you sure you want to upload local ` +
      `${args[3] ? args[3].trim().toLowerCase().split("/") : []}`.cyan +
      ` to Atlas?`,
  },
  // dumpAllFromFocal
  {
    command: "dumpAllFromLocal",
    subCommands: ["dumpallfromlocal"],
    helpMessage: () => `Dump all from local`,
  },
  // showAllCollections
  {
    command: "showAllCollections",
    subCommands: ["showallcollections"],
    helpMessage: () => `Show all collections`,
  },
  {
    command: "auditCollections",
    subCommands: ["auditcollections"],
    helpMessage: () => `Audit collections`,
  },
  // showCommands
  {
    command: "showCommands",
    subCommands: ["showcommands"],
    helpMessage: () => `Show commands`,
  },
  //summary
  {
    command: "summary",
    subCommands: ["summary"],
    helpMessage: () => `Show only commands`,
  },
  // processTaggedMatchData
  {
    command: "processtaggedmatchdata",
    subCommands: ["processtaggedmatchdata"],
    helpMessage: () => `Process tagged match data, enter tagged matchId or all`,
    acceptedArgument: `all or matchId`,
    confirmationQuestion: ({ args }) => {
      if (!args[3]) {
        throw new Error("No matchId specified");
      }
      const parameter = args[3].trim().toLowerCase();
      return (
        `This will addDetailToMatchActions createNewUniquePlayers processUniquePlayers updateWkTeamsAfterMatch updateLeagueFromMatch` +
        `Are you sure you want to procces tagged data for ` +
        `${
          parameter && parameter === "all"
            ? "all matches"
            : `for matchId: ${args[3].trim()}`
        }`.cyan +
        ` to Atlas?`
      );
    },
  },
  // checkAllLinkedPlayersData
  {
    command: "checkAllLinkedPlayersData",
    subCommands: ["checkalllinkedplayersdata"],
    helpMessage: () => `check all linked players data.`,
  },
  // updateAllLinkedPlayersData
  {
    command: "updateAllLinkedPlayersData",
    subCommands: ["updatealllinkedplayersdata"],
    helpMessage: () => `Update all linked players data`,
  },
  // checkMatchesThatHaveChanged
  {
    command: "checkMatchesThatHaveChanged",
    subCommands: ["checkmatchesthathavechanged"],
    helpMessage: () => `check matches that have changed`,
  },
  // deleteMatchesThatHaveChanged
  {
    command: "deleteMatchesThatHaveChanged",
    subCommands: ["deletematchesthathavechanged"],
    helpMessage: () => `delete matches that have changed`,
    confirmationQuestion: () =>
      `Are you sure you want to delete matches that have changed data?`,
  },
  {
    command: "deleteWkPlayersAndCreate",
    subCommands: ["deletewkplayersandcreate"],
    helpMessage: () => `Delete wkPlayers and rebuild`,
    confirmationQuestion: () =>
      `Are you sure you want to delete wkPlayers and rebuild?`,
  },
  {
    command: "auditLatestCompetition",
    subCommands: ["auditlatestcompetition"],
    helpMessage: () => `Audit latest competition data`,
  },
  {
    command: "auditAllCompetition",
    subCommands: ["auditallcompetitions"],
    helpMessage: () => `Audit all competitions data`,
  },
];

module.exports = {
  commandObjects,
  baseExceptions,
  collectionsObjects,
};
