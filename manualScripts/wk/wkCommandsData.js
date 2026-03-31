// eslint-disable-next-line no-unused-vars
const colors = require("colors");

const allDivisionKeys = [
  "homeAttackDivisionId",
  "homeDefenceDivisionId",
  "awayAttackDivisionId",
  "awayDefenceDivisionId",
];

const mapDivisionKeysChangePhase = [
  { previous: "homeAttackDivisionId", current: "homeDefenceDivisionId" },
  { previous: "homeDefenceDivisionId", current: "homeAttackDivisionId" },
  {
    previous: "awayAttackDivisionId",
    current: "awayDefenceDivisionId",
  },
  {
    previous: "awayDefenceDivisionId",
    current: "awayAttackDivisionId",
  },
];

const commandObjects = [
  // checkUniquePlayers and update
  {
    command: "checkuniqueplayersandupdate",
    subCommands: ["checkuniqueplayersandupdate"],
    helpMessage: () => `update unique wk players`,
  },
  // checkUniquePlayers
  {
    command: "checkuniqueplayers",
    subCommands: ["checkuniqueplayers"],
    helpMessage: () => `check unique wk players`,
  },
  // processAllMatchesWkData
  {
    command: "processallmatcheswkdata",
    subCommands: ["processallmatcheswkdata"],
    helpMessage: () => `process all wk matches data`,
  },
  // createWkTeamStats
  {
    command: "createwkteamsstats",
    subCommands: ["createwkteamsstats"],
    helpMessage: () => `create wk teams stats`,
  },
  // createWkDivisions
  {
    command: "createwkdivisions",
    subCommands: ["createwkdivisions"],
    helpMessage: () => `create create wk divisions`,
  },

  // summary
  {
    command: "summary",
    subCommands: ["summary"],
    helpMessage: () => `get list of commands`,
  },
];

module.exports = {
  commandObjects,
  allDivisionKeys,
  mapDivisionKeysChangePhase,
};
