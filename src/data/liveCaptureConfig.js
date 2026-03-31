export const liveCaptureConfigs = [
  {
    configId: "trackMatchTime",
    description: "Track match time",
    active: true,
  },
  {
    configId: "homeTeamEnabled",
    description: "",
    active: true,
  },
  {
    configId: "awayTeamEnabled",
    description: "",
    active: true,
  },
  {
    configId: "showTeamColours",
    description: "Show team colours",
    active: false,
  },
];

export const teamConfigs = [
  {
    configId: "trackPlayers",
    description: "Track players",
    active: true,
    functions: {
      getIsDisabled() {
        return false;
      },
    },
  },
  {
    configId: "trackShots",
    description: "Record shots",
    active: true,
    functions: {
      getIsDisabled() {
        return false;
      },
    },
  },
  {
    configId: "shotOutcome",
    description: "Shot hit/miss korf",
    active: true,
    functions: {
      getIsDisabled({ configs }) {
        return !configs.reduce((acc, val) => {
          return !acc && val.configId === "trackShots" ? val.active : acc;
        }, false);
      },
    },
  },
  {
    configId: "playerRetention",
    description: "Retention after shot",
    active: true,
    functions: {
      getIsDisabled({ configs }) {
        return (
          !configs.reduce((acc, val) => {
            return !acc && val.configId === "trackShots" ? val.active : acc;
          }, false) ||
          !configs.reduce((acc, val) => {
            return !acc && val.configId === "trackPlayers" ? val.active : acc;
          }, false)
        );
      },
    },
  },
  {
    configId: "playerAssistGoals",
    description: "Player assist for goal",
    active: true,
    functions: {
      getIsDisabled({ configs }) {
        return !configs.reduce((acc, val) => {
          return !acc && val.configId === "trackPlayers" ? val.active : acc;
        }, false);
      },
    },
  },
  {
    configId: "playerWinPenalty",
    description: "Player win penalty",
    active: false,
    functions: {
      getIsDisabled({ configs }) {
        return !configs.reduce((acc, val) => {
          return !acc && val.configId === "trackPlayers" ? val.active : acc;
        }, false);
      },
    },
  },
  {
    configId: "playerWinFreePass",
    description: "Player win free-pass",
    active: false,
    functions: {
      getIsDisabled({ configs }) {
        return !configs.reduce((acc, val) => {
          return !acc && val.configId === "trackPlayers" ? val.active : acc;
        }, false);
      },
    },
  },
  {
    configId: "playerSteal",
    description: "Player defensive steal",
    active: false,
    functions: {
      getIsDisabled({ configs }) {
        return !configs.reduce((acc, val) => {
          return !acc && val.configId === "trackPlayers" ? val.active : acc;
        }, false);
      },
    },
  },
  {
    configId: "trackInDefence",
    description: "Track defence",
    active: false,
    isDisabled: true,
    functions: {
      getIsDisabled({ configs }) {
        return !configs.reduce((acc, val) => {
          return !acc && val.configId === "trackPlayers" ? val.active : acc;
        }, false);
      },
    },
  },
  {
    configId: "concedeGoalPlayer",
    description: "Player goal conceded",
    active: true,
    functions: {
      getIsDisabled({ configs }) {
        return !configs.reduce((acc, val) => {
          return !acc && val.configId === "trackInDefence"
            ? val.active && !val.disabled
            : acc;
        }, false);
      },
    },
  },
  {
    configId: "concedePenaltyPlayer",
    description: "Player concede penalty",
    active: true,
    functions: {
      getIsDisabled({ configs }) {
        return !configs.reduce((acc, val) => {
          return !acc && val.configId === "trackInDefence"
            ? val.active && !val.disabled
            : acc;
        }, false);
      },
    },
  },
  {
    configId: "concedeFreePassPlayer",
    description: "Player concede free pass",
    active: true,
    functions: {
      getIsDisabled({ configs }) {
        return !configs.reduce((acc, val) => {
          return !acc && val.configId === "trackInDefence"
            ? val.active && !val.disabled
            : acc;
        }, false);
      },
    },
  },
];

export const baseTeams = [
  {
    teamName: "Home Team",
    teamNameShort: "HOME",
    colour: "#0000FF",
    textColour: "#ffffff",
  },
  {
    teamName: "Away Team",
    teamNameShort: "AWAY",
    colour: "#800080",
    textColour: "#ffffff",
  },
];
