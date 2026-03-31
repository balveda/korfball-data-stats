export const commentaryControls = [
  {
    controlId: "menu",
    tooltipText: "Main menu",
    y: 60,
    hideInHelp: true,
    offsetX: 20,
  },
  { controlId: "help", tooltipText: "Help", y: 60, hideInHelp: true },
  { controlId: "launch", tooltipText: "Launch", y: 60, hideInHelp: true },
  {
    controlId: "data",
    tooltipText: "View match data",
    y: 60,
    hideInHelp: true,
  },
  {
    controlId: "changeAttack",
    tooltipText: "Switch attack team",
    rightSide: true,
  },
  { controlId: "api", helpHeaderText: "Data import", matchType: "wkImport" },
  {
    controlId: "refresh",
    tooltipText: "Refresh data from API",
    y: 60,
    parent: "api",
    matchType: "wkImport",
  },

  {
    controlId: "addGoal",
    tooltipText: "Add goal to team",
    matchType: "manual",
    offsetX: 50,
  },
  {
    controlId: "deleteGoal",
    tooltipText: "Delete goal from team",
    matchType: "manual",
    offsetX: 50,
  },
  {
    controlId: "statusBad",
    tooltipText: "Connection unsuccessful",
    y: 60,
    parent: "api",
    matchType: "wkImport",
  },
  {
    controlId: "statusGood",
    tooltipText: "Data import successful",
    y: 60,
    parent: "api",
    matchType: "wkImport",
  },
  {
    controlId: "statusPending",
    tooltipText: "Data import pending",
    parent: "api",
    matchType: "wkImport",
  },

  { controlId: "views", helpHeaderText: "Views" },
  {
    controlId: "fullScreen",
    tooltipText: "Show 2 divisions",
    y: 60,
    offsetX: -40,
    rightSide: true,
    parent: "views",
  },
  {
    controlId: "closeFullScreen",
    tooltipText: "Show all",
    rightSide: true,
    y: 60,
    hideInHelp: true,
    hideInControls: true,
    parent: "views",
  },
  {
    controlId: "switch",
    tooltipText: "Switch sides",
    rightSide: true,
    y: 60,
    parent: "views",
  },
  {
    controlId: "switchTeamAttackDefence",
    offsetY: 20,
  },

  {
    controlId: "divisionStatusLeft",
    offsetY: 40,
    hideInHelp: true,
  },
  {
    controlId: "divisionStatusRight",
    offsetY: 40,
    rightSide: true,
    hideInHelp: true,
  },
  {
    controlId: "femaleIcon",
    offsetY: 40,
    tooltipText: "Female player",
    hideInHelp: true,
  },
  {
    controlId: "addFemalePlayer",
    hideInHelp: true,
    offsetY: -40,
  },
  {
    controlId: "addMalePlayer",
    hideInHelp: true,
    offsetY: -40,
  },
  {
    controlId: "maleIcon",
    offsetY: 40,
    tooltipText: "Male player",
    hideInHelp: true,
  },
  {
    controlId: "divisionStatusRight",
    offsetY: 40,
    rightSide: true,
    hideInHelp: true,
  },
  {
    controlId: "drag",
    offsetY: 10,
    offsetX: 0,
    tooltipText: "Drag players to reposition them",
    hideInHelp: true,
  },
  {
    controlId: "subIn",
    tooltipText: "Substitute player in",
    rightSide: true,
    offsetY: 40,
    parent: "inputMode",
    matchType: "manual",
  },
  {
    controlId: "subOut",
    tooltipText: "Substitute player out",
    rightSide: true,
    offsetY: 40,
    parent: "inputMode",
    matchType: "manual",
  },
  {
    controlId: "inputMode",
    helpHeaderText: "Enter input mode",
    y: 60,
    functions: {
      getTooltipText({ showInputControls }) {
        return showInputControls ? "Exit input mode" : "Set input mode";
      },
    },
  },
  {
    controlId: "editName",
    rightSide: true,
    offsetY: 40,
    functions: {
      getTooltipText({ matchType }) {
        return matchType === "manual"
          ? "Edit player details"
          : "Edit player name";
      },
    },
    parent: "inputMode",
  },
];
