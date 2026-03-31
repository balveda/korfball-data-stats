export const liveWizzardInputs = [
  {
    inputId: "penaltyShotCommand",
    inputType: "actionType",
    inputIndex: 0,
    wizzardCommand: "penaltyShot",
    inputLabel: "penalty",
    targetInputs: "shot",
    configurable: false,
    inputTeamKey: "attackTeamId",
    inlineIconType: "missedShot",
    clockStatus: "clockRunning",
    decorate: {
      decorateAction({ action }) {
        action.actionType = "shot";
        action.shotType = "penalty";
        action.penaltyPending = false;
        action.shot = 1;
        action.teamId = action.attackTeamId;
        return action;
      },
    },
    check: {
      showInput({ action, actions }) {
        if (
          actions.length &&
          action.clockStatus === "clockRunning" &&
          actions[actions.length - 1].penaltyPending
        ) {
          return true;
        } else {
          return false;
        }
      },
    },
  },
  {
    inputId: "forceSubCommand",
    inputType: "actionType",
    inputIndex: 0,
    wizzardCommand: "forceSub",
    inputLabel: "forced sub",
    targetInputs: "substitution",
    startInput: "playerIn",
    configurable: false,
    clockStatus: "clockStopped",
    inputTeamKey: "substitutionTeamId",
    iconType: "substitution",
    decorate: {
      decorateAction({ action, actions }) {
        const previousAction = actions[actions.length - 1];
        action.substitutionTeamId = previousAction.cardTeamId;
        action.teamId = previousAction.cardTeamId;
        action.substitutionGender = previousAction.cardGender;
        action.playerOutId = previousAction.cardPlayerId;
        action.actionType = "substitution";
        action.forceSubPending = null;
        return action;
      },
    },
    check: {
      showInput({ action }) {
        return action.forceSubPending;
      },
    },
  },
  {
    inputId: "freePassCommand",
    inputType: "actionType",
    inputIndex: 0,
    wizzardCommand: "freePass",
    inputLabel: "free pass",
    targetInputs: "shot",
    configurable: false,
    inlineIconType: "missedShot",
    inputTeamKey: "attackTeamId",
    clockStatus: "clockRunning",
    decorate: {
      decorateAction({ action }) {
        action.actionType = "shot";
        action.shotType = "freePass";
        action.freePassPending = false;
        action.shot = 1;
        action.teamId = action.attackTeamId;
        return action;
      },
    },
    check: {
      showInput({ action, actions }) {
        if (!actions.length) {
          return false;
        } else {
          return (
            actions[actions.length - 1].freePassPending &&
            actions[actions.length - 1].actionType === "resume" &&
            action.clockStatus === "clockRunning"
          );
        }
      },
    },
  },
  {
    inputId: "startMatchCommand",
    inputType: "actionType",
    inputIndex: 0,
    wizzardCommand: "startMatch",
    inputLabel: "start match",
    clockStatus: "matchNotStarted",
    configurable: false,
    inputTeamKey: "attackTeamId",
    inlineIconType: "whistle",
    iconType: "resumeIcon",
    showOptionsInWizzard: true,
    decorate: {
      decorateAction({ action }) {
        action.actionType = "startMatch";
        action.comment = "match started";
        action.clockStatus = "clockRunning";
        action.saveAction = true;
        action.startOfPeriod = 1;
        action.matchPeriod = 1;
        action.startAttackIndex = 1;
        return action;
      },
      actionMessage() {
        const message = "match started";
        return message;
      },
    },
    check: {
      showInput({ action, match }) {
        return (
          match.startTeamId &&
          !match.matchComplete &&
          action.clockStatus === "matchNotStarted"
        );
      },
    },
  },
  {
    inputId: "startPeriodCommand",
    inputType: "actionType",
    inputIndex: 0,
    wizzardCommand: "startPeriod",
    inputLabel: "start period",
    panelItemCheck: {
      check({ match }) {
        return match.catpureRealTime;
      },
    },
    inputText: "start period",
    keyShortcut: "KeyN",
    clockStatus: "clockStopped",
    configurable: false,
    inputTeamKey: "attackTeamId",
    inlineIconType: "whistle",
    decorate: {
      decorateAction({ action }) {
        action.actionType = "startPeriod";
        action.comment = `start period ${action.matchPeriod}`;
        action.clockStatus = "clockRunning";
        action.startOfPeriod = 1;
        action.startAttackIndex = action.attackIndex;
        action.saveAction = true;
        return action;
      },
      actionMessage() {
        const message = "period started";
        return message;
      },
    },
    check: {
      showInput({ action, actions, match }) {
        const activePeriods = [...actions, action].reduce((acc, val) => {
          if (val.startOfPeriod) return acc + 1;
          if (val.endOfPeriod) {
            return acc - 1;
          } else {
            return acc;
          }
        }, 0);
        return (
          activePeriods !== 1 &&
          action.clockStatus !== "matchNotStarted" &&
          action.clockStatus !== "goldenGoalPending" &&
          !match.matchComplete
        );
      },
    },
  },
  {
    inputId: "startTeamCommand",
    inputType: "actionType",
    inputIndex: 0,
    wizzardCommand: "startTeam",
    clockStatus: "matchNotStarted",
    inputLabel: "set start team",
    showOptionsInWizzard: true,
    configurable: false,
    decorate: {
      decorateAction({ action }) {
        action.actionType = "startTeam";
        return action;
      },
    },
    check: {
      showInput({ match }) {
        return !match.startTeamId;
      },
    },
  },
  {
    inputId: "shotCommand",
    inputType: "actionType",
    inputIndex: 0,
    wizzardCommand: "shot",
    inputLabel: "shot",
    clockStatus: "clockRunning",
    configurable: true,
    inputTeamKey: "attackTeamId",
    configHeader: "configure shot data collection",
    inlineIconType: "missedShot",
    showOptionsInWizzard: true,
    check: {
      showInput({ action }) {
        return (
          action.clockStatus === "clockRunning" &&
          action.possessionTeamId === action.attackTeamId
        );
      },
    },
    decorate: {
      decorateAction({ action }) {
        action.actionType = "shot";
        action.freePassPending = false;
        action.shot = 1;
        action.teamId = action.attackTeamId;
        return action;
      },
    },
  },
  {
    inputId: "goalOtherEndCommand",
    inputType: "actionType",
    wizzardCommand: "goal",
    inputIndex: 0,
    inputLabel: "goal other team",
    clockStatus: "clockRunning",
    configurable: true,
    inputTeamKey: "defenceTeamId",
    configHeader: "goal other end command",
    inlineIconType: "missedShot",
    iconType: "missedShot",
    showOptionsInWizzard: false,
    check: {
      showInput() {
        return false;
      },
    },
    decorate: {
      decorateAction({ action }) {
        action.actionType = "shot";
        action.freePassPending = false;
        action.shot = 1;
        action.goal = 1;
        action.attackTeam = action.attackTeam === "home" ? "away" : "home";
        action.defenceTeam = action.defenceTeam === "home" ? "away" : "home";
        action.teamId = action.defenceTeamId;
        action.defenceTeamId = action.attackTeamId;
        action.attackTeamId = action.teamId;
        action.saveAction = true;
        return action;
      },
    },
  },

  {
    inputId: "ballOverCommand",
    inputType: "actionType",
    inputIndex: 0,
    wizzardCommand: "ballOver",
    inputLabel: "attack",
    inlineIconType: "ballOver",
    clockStatus: "clockRunning",
    inputTeamKey: "defenceTeamId",
    configurable: false,
    iconType: "launchIcon",
    decorate: {
      decorateAction({ action, match }) {
        action.actionType = "ballOver";
        action.clockStatus = "clockRunning";
        action.lastActionOfAttack = true;
        action.startAttackIndex = action.attackIndex + 1;
        action.saveAction = true;
        action.teamId =
          match.homeTeamId === action.attackTeamId
            ? match.awayTeamId
            : match.homeTeamId;
        return action;
      },
    },
    check: {
      showInput({ action }) {
        return action.clockStatus === "clockRunning";
      },
    },
  },

  {
    inputId: "stealCommand",
    inputType: "actionType",
    inputIndex: 0,
    wizzardCommand: "steal",
    inputLabel: "steal",
    configurable: false,
    inputTeamKeyFunction: {
      getTeamKey({ action }) {
        return action.possessionTeamId === action.homeTeamId
          ? "awayTeamId"
          : "homeTeamId";
      },
    },
    configHeader: "configure steal data collection",
    inlineIconType: "steal",
    clockStatus: "clockRunning",
    iconType: "steal",
    decorate: {
      decorateAction({ action, match }) {
        action.actionType = "steal";
        action.steal = 1;
        action.changeOfPossession = 1;
        action.stealPossessionTeamId =
          action.possessionTeamId === match.homeTeamId
            ? match.awayTeamId
            : match.homeTeamId;
        action.possessionTeamId = action.stealPossessionTeamId;
        action.teamId = action.stealPossessionTeamId;
        return action;
      },
    },
    check: {
      showInput({ action }) {
        return action.clockStatus === "clockRunning";
      },
    },
  },
  {
    inputId: "resumeCommand",
    inputType: "actionType",
    inputIndex: 0,
    wizzardCommand: "resume",
    inputLabel: "resume",
    panelItem: false,
    clockStatus: "clockStopped",
    configurable: false,
    inputTeamKey: "possessionTeamId",
    inlineIconType: "resumeIcon",
    iconType: "resumeIcon",
    check: {
      showInput({ actions, action }) {
        if (action.clockStatus === "clockRunning") return false;
        const activePeriods = actions.reduce((acc, val) => {
          if (val.startOfPeriod) return acc + 1;
          if (val.endOfPeriod) {
            return acc - 1;
          } else {
            return acc;
          }
        }, 0);
        return activePeriods !== 0;
      },
    },
    decorate: {
      decorateAction({ action }) {
        action.actionType = "resume";
        action.clockStatus = "clockRunning";
        action.saveAction = true;
        return action;
      },
    },
  },
  {
    inputId: "giveCardCommand",
    inputType: "actionType",
    inputIndex: 0,
    wizzardCommand: "giveCard",
    inputLabel: "card",
    panelItem: false,
    keyShortcut: "KeyC",
    clockStatus: "clockStopped",
    configurable: false,
    inputTeamKey: null,
    iconType: "giveCard",
    resultText: null,
    inputText: "card",
    decorate: {
      decorateAction({ action }) {
        action.actionType = "giveCard";
        action.cardGiven = 1;
        return action;
      },
    },
    check: {
      showInput({ action }) {
        return action.clockStatus === "clockStopped";
      },
    },
  },
  {
    inputId: "timeOutCommand",
    inputType: "actionType",
    inputIndex: 0,
    wizzardCommand: "timeOut",
    inputLabel: "time out",
    panelItem: false,
    keyShortcut: "KeyT",
    clockStatus: "clockStopped",
    configurable: false,
    inputTeamKey: null,
    iconType: "hourGlass",
    inputText: "time out",
    decorate: {
      decorateAction({ action }) {
        action.actionType = "timeOut";
        action.timeOut = 1;
        return action;
      },
    },
    check: {
      showInput({ action, match }) {
        return action.clockStatus === "clockStopped" && !match.matchComplete;
      },
    },
  },
  {
    inputId: "substitutionCommand",
    inputType: "actionType",
    inputIndex: 0,
    wizzardCommand: "substitution",
    inputLabel: "sub",
    clockStatus: "clockStopped",
    iconType: "substitution",
    keyShortcut: "KeyS",
    panelItem: false,
    inputTeamKey: null,
    inputText: "make sub",
    decorate: {
      decorateAction({ action, teams }) {
        action.actionType = "substitution";
        action.clockStatus = "clockStopped";
        const teamsWithPlayers = teams.filter((t) => t.hasPlayers);
        if (teamsWithPlayers.length === 1) {
          action.teamId = teamsWithPlayers[0].teamId;
          action.substitutionTeamId = teamsWithPlayers[0].teamId;
          return action;
        } else {
          return action;
        }
      },
    },
    check: {
      showInput({ action, match }) {
        return action.clockStatus === "clockStopped" && !match.matchComplete;
      },
    },
  },
  {
    inputId: "endPeriodCommand",
    inputType: "actionType",
    inputIndex: 0,
    wizzardCommand: "endPeriod",
    inputLabel: "end period",
    panelItem: true,
    keyShortcut: "KeyE",
    inputText: "end period",
    clockStatus: "clockRunning",
    hideInWizzard: true,
    inputTeamKey: null,
    configurable: false,
    decorate: {
      decorateAction({ action, actions, match }) {
        action.actionType = "endPeriod";
        action.lastActionOfAttack = true;
        action.endOfPeriod = 1;
        action.comment = `end period ${action.matchPeriod}`;
        action.saveAction = true;
        action.clockStatus = "clockStopped";
        const matchPeriod = action.matchPeriod + 1;
        if (match.matchPeriods < matchPeriod) {
          if (!match.playGoldenGoal) {
            action.matchComplete = true;
            action.comment = `end of match`;
          } else {
            const scoreDiff = actions.reduce((acc, val) => {
              return val.goal
                ? val.attackTeam === "home"
                  ? acc + 1
                  : acc - 1
                : acc;
            }, 0);
            if (!scoreDiff) {
              action.clockStatus = "goldenGoalPending";
              action.comment = "golden goal pending";
            } else {
              action.matchComplete = true;
              action.comment = `end of match`;
            }
          }
        }
        return action;
      },
    },
    check: {
      showInput({ actions }) {
        const activePeriods = actions.reduce((acc, val) => {
          if (val.startOfPeriod) return acc + 1;
          if (val.endOfPeriod) {
            return acc - 1;
          } else {
            return acc;
          }
        }, 0);
        return activePeriods === 1;
      },
    },
  },
  {
    inputId: "setUpGoldenGoalCommand",
    inputType: "actionType",
    inputIndex: 0,
    wizzardCommand: "setUpGoldenGoal",
    inputLabel: "set up GG",
    panelItem: false,
    inputText: "set up golden goal",
    clockStatus: "clockStopped",
    inputTeamKey: null,
    configurable: false,
    decorate: {
      decorateAction({ action }) {
        action.clockStatus = "clockStopped";
        action.goldenGoal = true;
        return action;
      },
    },
    check: {
      showInput({ action }) {
        return action.clockStatus === "goldenGoalPending";
      },
    },
  },
  {
    active: true,
    configurable: true,
    dependencies: [],
    inputIndex: 1,
    actionType: "shot",
    input: "shootingPlayer",
    valueField: "shootingPlayerId",
    inputType: "player",
    inputLabel: "shooter",
    requestText: "shooting player",
    configText: "select shooting player",
    optional: false,
    playersSelectString: "attackPlayers",
    adjustableOptions: ["all"],
    editable: true,
    inputTeamKey: "attackTeamId",
    iconType: "missedShot",
    decorate: {
      decorateAction({ action, player }) {
        if (player.playerId) {
          action.shootingPlayerId = player.playerId;
          action.playerGender = player.playerGender;
          action.teamId = player.teamId;
          action.shotType = action.shotType ? action.shotType : "open";
        }
        return action;
      },
    },
    check: {
      showInput({ action }) {
        return action.shootingPlayerId ? false : true;
      },
    },
  },
  {
    active: true,
    configurable: true,
    dependencies: [],
    inputIndex: 1,
    actionType: "substitution",
    input: "substitutionTeam",
    valueField: "substitutionTeamId",
    inputType: "team",
    inputLabel: "substitution team",
    requestText: "substitution team",
    configText: "select team making substitution",
    optional: false,
    editable: false,
    decorate: {
      decorateAction({ action, team }) {
        action.substitutionTeamId = team.teamId;
        action.teamId = team.teamId;
        return action;
      },
    },
    check: {
      showInput({ action }) {
        return action.substitutionTeamId ? false : true;
      },
    },
  },
  {
    active: true,
    configurable: true,
    dependencies: [],
    inputIndex: 1,
    actionType: "timeOut",
    input: "timeOutTeam",
    valueField: "timeOutTeamId",
    inputType: "team",
    inputLabel: "time out team",
    requestText: "time out taken by",
    configText: "record time out team",
    optional: false,
    editable: true,
    decorate: {
      decorateAction({ action, team }) {
        if (team) {
          action.timeOutTeamName = team.teamName;
          action.timeOutTeamId = team.teamId;
        } else {
          action.timeOutTeamName = null;
          action.timeOutTeamId = null;
        }
        return action;
      },
    },
  },
  {
    active: true,
    configurable: false,
    dependencies: [],
    inputIndex: 1,
    actionType: "whistle",
    input: "whistlePossessionTeam",
    showDivisionRole: true,
    inputTeamKey: "whistlePossessionTeamId",
    valueField: "whistlePossessionTeamId",
    inputType: "team",
    inputLabel: "awarded to team",
    requestText: "Whistle awarded to:",
    configText: "select which team gets the ball",
    iconType: "whistle",
    optional: false,
    editable: false,
    check: {
      showInput({ action }) {
        return ["penalty", "freePass"].includes(action.whistleType)
          ? false
          : true;
      },
    },
    decorate: {
      decorateAction({ action, team }) {
        if (team) {
          if (action.possessionTeamId !== team.teamId) {
            action.changeOfPossession = 1;
          } else {
            action.changeOfPossession = 0;
          }
          action.possessionTeamId = team.teamId;
          action.teamId = team.teamId;
          action.whistlePossessionTeamId = team.teamId;
        }

        return action;
      },
    },
  },
  {
    active: true,
    configurable: false,
    dependencies: [],
    inputIndex: 1,
    actionType: "startTeam",
    input: "startTeam",
    inputType: "team",
    valueField: "startTeamId",
    inputLabel: "match start team",
    requestText: "Set start team",
    configText: "match start team",
    hideCommands: true,
    optional: false,
    editable: false,
    decorate: {
      decorateAction({ action, team }) {
        action.startTeamId = team.teamId;
        action.possessionTeamId = team.teamId;
        action.attackTeamId = team.teamId;
        action.message = "start team selected";
        return action;
      },
    },
  },
  {
    active: true,
    configurable: true,
    dependencies: [],
    inputIndex: 1,
    actionType: "giveCard",
    input: "cardType",
    valueField: "cardType",
    inputType: "string",
    inputLabel: "card type",
    requestText: "card type",
    configText: "select card type",
    resultText: null,
    optional: false,
    editable: true,
    colours: {
      getOptionColours({ option }) {
        switch (option) {
          case "red":
            return {
              colour: "#CE1111",
              textColour: "white",
            };
          case "yellow":
            return {
              colour: "#E5E10D",
              textColour: "black",
            };
          case "green":
            return {
              colour: "#2C9B18",
              textColour: "white",
            };
          default:
            return {
              colour: "#333",
              textColour: "white",
            };
        }
      },
    },
    filterOptions: {
      filterOptions() {
        return ["yellow", "red", "green"];
      },
    },
    decorate: {
      decorateAction({ action, value }) {
        const cardTypeObject = [
          { type: "red", colour: "red", forceSubPending: false },
          { type: "yellow", colour: "yellow", forceSubPending: false },
          { type: "green", colour: "green", forceSubPending: false },
        ].find((c) => c.type === value);
        if (cardTypeObject) {
          action.forceSubPending = cardTypeObject.forceSubPending;
        }
        action.cardType = value;
        return action;
      },
    },
  },
  {
    active: true,
    configurable: false,
    inputIndex: 1,
    actionType: "setUpGoldenGoal",
    input: "goldenGoalStartTeamId",
    valueField: "goldenGoalStartTeamId",
    requestText: "start team",
    inputType: "team",
    inputLabel: "start team",
    configText: "start team",
    optional: false,
    editable: false,
    decorate: {
      decorateAction({ action, team }) {
        action.goldenGoalStartTeamId = team.teamId;
        return action;
      },
    },
  },
  {
    active: true,
    configurable: true,
    dependencies: ["substitutionTeam"],
    inputIndex: 2,
    actionType: "substitution",
    input: "substitutionGender",
    valueField: "substitutionGender",
    inputType: "string",
    inputLabel: "boy or girl",
    requestText: "boy or girl",
    configText: "select gender of sub",
    optional: false,
    options: ["female", "male"],
    editable: false,
    inputTeamKey: "substitutionTeamId",
    decorate: {
      decorateAction({ action, value }) {
        action.substitutionGender = value;
        return action;
      },
    },
  },
  {
    active: true,
    configurable: false,
    dependencies: ["whistlePossessionTeam"],
    inputIndex: 2,
    actionType: "whistle",
    input: "whistleType",
    valueField: "whistleType",
    inputType: "string",
    inputLabel: "ref's decision",
    requestText: "whistle outcome",
    configText: "record the outcome of the decision",
    iconType: "whistle",
    optional: false,
    editable: false,
    inputTeamKey: "possessionTeamId",
    filterOptions: {
      filterOptions({ action }) {
        if (action.possessionTeamId === action.attackTeamId) {
          return ["outball", "restart", "freePass", "penalty"];
        } else {
          return ["outball", "restart"];
        }
      },
    },
    decorate: {
      decorateAction({ action, value }) {
        action.whistleType = value;
        action.clockStatus = "clockStopped";
        action.freePassPending = null;
        action.penaltyPending = null;
        switch (value) {
          case "freePass":
            action.freePassPending = true;
            break;
          case "penalty":
            action.penaltyPending = true;
            break;
          default:
        }

        return action;
      },
    },
  },
  {
    active: true,
    configurable: true,
    dependencies: ["cardType"],
    inputIndex: 2,
    actionType: "giveCard",
    input: "cardTeamId",
    valueField: "cardTeamId",
    inputType: "team",
    inputLabel: "team of carded player",
    requestText: "by team",
    configText: "select team with carded player",
    optional: false,
    editable: false,
    decorate: {
      decorateAction({ action, team }) {
        action.cardTeamId = team.teamId;
        action.teamId = team.teamId;
        return action;
      },
    },
  },
  {
    active: true,
    configurable: false,
    inputIndex: 2,
    actionType: "setUpGoldenGoal",
    input: "goldenGoalStartDivision",
    valueField: "goldenGoalStartDivision",
    requestText: "attack division",
    inputType: "division",
    inputLabel: "attack division",
    configText: "attack division",
    optional: false,
    editable: false,
    inputTeamKey: "goldenGoalStartTeamId",
    decorate: {
      decorateAction({ action, value, actions }) {
        action.goldenGoalStartDivision = value;
        const homeAway = value.substring(0, 4);
        const label = value.substring(4, 5);
        const oppositeLabel = label === "A" ? "D" : "A";
        const endPeriodAction = [...actions]
          .reverse()
          .find((a) => a.endOfPeriod);
        if (
          endPeriodAction.attackDivision === value ||
          endPeriodAction.defenceDivision === `${homeAway}${oppositeLabel}`
        ) {
          action.goldenGoalSwitchedDivisions = false;
        } else {
          action.goldenGoalSwitchedDivisions = true;
        }
        return action;
      },
    },
  },
  {
    active: true,
    configurable: true,
    dependencies: ["substitutionTeam", "substitutionGender"],
    inputIndex: 3,
    actionType: "substitution",
    input: "playerOut",
    valueField: "playerOutId",
    requestText: "player out",
    inputType: "player",
    inputLabel: "player out",
    configText: "record player going out",
    optional: false,
    playersSelectString: "playerOut",
    inputTeamKey: "substitutionTeamId",
    editable: false,
    decorate: {
      decorateAction({ action, player }) {
        if (player) {
          action.playerOutId = player.playerId;
        } else {
          action.playerOutId = null;
        }
        return action;
      },
    },
  },
  {
    active: true,
    configurable: true,
    dependencies: ["cardType, cardTeamId"],
    inputIndex: 3,
    actionType: "giveCard",
    input: "cardGender",
    valueField: "cardGender",
    inputType: "string",
    inputLabel: "boy or girl",
    requestText: "boy or girl",
    configText: "select gender of carded player",
    optional: false,
    options: ["female", "male", "coach"],
    editable: false,
    inputTeamKey: "cardTeamId",
    showOptionsInWizzard: true,
    decorate: {
      decorateAction({ action, value }) {
        if (value === "coach") {
          action.cardPlayerId = "coach";
          action.saveAction = true;
        } else {
          action.cardGender = value;
        }
        return action;
      },
    },
  },
  {
    active: true,
    configurable: false,
    dependencies: [],
    inputIndex: 4,
    actionType: "shot",
    input: "shotOutcome",
    valueField: "shotOutcome",
    inputType: "string",
    inputLabel: "shot outcome",
    requestText: "shot outcome",
    resultText: null,
    configText: "record shot outcome",
    optional: false,
    options: ["goal", "hit", "missed", "blocked", "defended"],
    optionsIcons: ["ball", "missedShot", "missedShot", "steal", "steal"],
    adjustableOptions: ["hit", "missed", "blocked"],
    editable: false,
    inputTeamKey: "attackTeamId",
    decorate: {
      decorateAction({ action, value, playedSeconds }) {
        action.shotOutcome = value;
        action.outcomeAt = playedSeconds;
        switch (value) {
          case "goal":
            action.goal = 1;
            action.shotPossession = "retained";
            action.shotPossessionFinal = "retained";
            action.shotPossessionTeamId = action.attackTeamId;
            action.lastActionOfAttack = true;
            action.clockStatus = "clockStopped";
            break;
          case "hit":
          case "missed":
          case "blocked":
            action.goal = 0;
            action.lastActionOfAttack = false;
            action.clockStatus = "clockRunning";
            break;
          case "defended":
            action.goal = 0;
            action.changeOfPossession = 1;
            action.possessionTeamId = action.defenceTeamId;
            action.whistlePossessionTeamId = action.defenceTeamId;
            action.shotPossession = "lost";
            action.shotPossessionFinal = "lost";
            action.shotPossessionTeamId = action.defenceTeamId;
            action.clockStatus = "clockStopped";
            action.saveAction = true;
            break;
          default:
            action.changeOfPossession = null;
            action.possessionTeamId = null;
            action.whistlePossessionTeamId = null;
            action.shotPossession = null;
            action.shotPossessionFinal = null;
            action.shotPossessionTeamId = null;
        }
        return action;
      },
    },
    colours: {
      getOptionColours({ option, action, teams }) {
        switch (option) {
          case "goal": {
            const team = teams.find((t) => t.teamId === action.attackTeamId);
            return {
              colour: team.colour,
              textColour: team.textColour,
            };
          }
          case "hit":
            return {
              colour: "#EDAA01",
              textColour: "black",
            };
          case "defended":
            return {
              colour: "black",
              textColour: "white",
            };
          default:
            return {
              colour: "#333",
              textColour: "white",
            };
        }
      },
    },
  },
  {
    active: true,
    configurable: true,
    dependencies: ["substitutionTeam", "substitutionGender", "playerOut"],
    inputIndex: 4,
    actionType: "substitution",
    input: "playerIn",
    valueField: "playerInId",
    requestText: "player in",
    configText: "record player coming in",
    inputType: "player",
    inputLabel: "player in",
    optional: false,
    playersSelectString: "playerIn",
    editable: false,
    decorate: {
      decorateAction({ action, player }) {
        if (player) {
          action.playerInId = player.playerId;
          action.forceSubPending = null;
        } else {
          action.playerInId = null;
        }
        return action;
      },
    },
  },
  {
    active: true,
    configurable: true,
    dependencies: ["cardTeam", "cardGender"],
    inputIndex: 4,
    actionType: "giveCard",
    input: "cardPlayerId",
    valueField: "cardPlayerId",
    requestText: "carded player",
    inputType: "player",
    inputLabel: "carded player",
    configText: "carded player",
    optional: false,
    editable: true,
    playersSelectString: "cardedPlayer",
    decorate: {
      decorateAction({ action, player }) {
        if (player.playerId) {
          action.cardPlayerId = player.playerId;
        }
        return action;
      },
    },
  },

  {
    active: true,
    configurable: true,
    dependencies: [],
    inputIndex: 5,
    actionType: "shot",
    input: "shotPossession",
    valueField: "shotPossession",
    inputType: "string",
    inputLabel: "possession",
    requestText: "retention result",
    configText: "collect result",
    optional: false,
    options: ["retained", "lost", "referee"],
    editable: false,
    inputTeamKeyFunction: {
      getTeamKey({ action, option }) {
        switch (option) {
          case "retained":
            return "attackTeamId";
          case "lost":
            return action.attackTeamId === action.homeTeamId
              ? "awayTeamId"
              : "homeTeamId";
          default:
            return null;
        }
      },
    },
    filterOptions: {
      filterOptions({ match }) {
        return match.captureWhistles
          ? ["retained", "lost", "referee"]
          : ["retained", "lost"];
      },
    },
    check: {
      showInput({ action }) {
        return !action.goal;
      },
    },
    decorate: {
      decorateAction({ action, value }) {
        action.shotPossession = value;
        switch (value) {
          case "lost":
            action.changeOfPossession = 1;
            action.possessionTeamId = action.defenceTeamId;
            action.shotPossessionTeamId = action.defenceTeamId;
            action.shotPossessionFinal = "lost";
            break;
          case "retained":
            action.possessionTeamId = action.attackTeamId;
            action.shotPossessionTeamId = action.attackTeamId;
            action.shotPossessionFinal = "retained";
            action.changeOfPossession = 0;
            break;
          default:
            action.changeOfPossession = 0;
            action.shotPossessionFinal = null;
            action.possessionTeamId = action.attackTeamId;
        }
        return action;
      },
    },
    colours: {
      getOptionColours({ option, action, teams }) {
        switch (option) {
          case "lost":
            return {
              colour: teams.find((t) => t.teamId !== action.attackTeamId)
                .colour,
              textColour: teams.find((t) => t.teamId !== action.attackTeamId)
                .textColour,
            };
          case "referee":
            return { colour: "black", textColour: "white" };
          default:
            return {
              colour: teams.find((t) => t.teamId === action.attackTeamId)
                .colour,
              textColour: teams.find((t) => t.teamId === action.attackTeamId)
                .textColour,
            };
        }
      },
    },
  },
  {
    active: true,
    configurable: true,
    dependencies: ["shootingPlayer"],
    inputIndex: 6,
    actionType: "shot",
    input: "assistPlayer",
    valueField: "assistPlayerId",
    requestText: "assisted by",
    configText: "select assist player - goal only",
    inputType: "player",
    inputLabel: "assist player",
    adjustableOptions: ["all"],
    inputTeamKey: "attackTeamId",
    optional: true,
    editable: true,
    check: {
      showInput({ action, match }) {
        if (!match.configObjects[action.attackTeamId].playerAssistGoals)
          return false;
        return action.goal === 1 && action.shotType !== "penalty";
      },
    },
    playersSelectString: "attackingPlayersNotShootingPlayer",
    decorate: {
      decorateAction({ action, player }) {
        if (player) {
          if (player.option === "none") {
            action.assist = 1;
            action.assistName = "none";
            action.assistPlayerId = "none";
          }
          if (player.playerId) {
            action.assist = 1;
            action.assistName = player.playerName;
            action.assistPlayerId = player.playerId;
          }
          action.saveAction = true;
        } else {
          action.assist = null;
          action.assistName = null;
          action.assistPlayerId = null;
        }

        return action;
      },
    },
  },
  {
    active: true,
    configurable: true,
    dependencies: ["shotPossession"],
    inputIndex: 7,
    actionType: "shot",
    input: "collectPlayer",
    valueField: "collectPlayerId",
    requestText: "collected by",
    configText: "collection/retention player",
    adjustableOptions: ["all"],
    inputType: "player",
    inputLabel: "who got the ball",
    optional: true,
    editable: true,
    check: {
      showInput({ action, match }) {
        if (!match.configObjects[action.attackTeamId].playerRetention)
          return false;

        return !action.goal && action.shotPossession !== "referee";
      },
    },
    playersSelectString: "possessionPlayers",
    decorate: {
      decorateAction({ action, player }) {
        if (player) {
          if (player.option === "none") {
            action.collect = 1;
            action.collectName = "none";
            action.collectPlayerId = "none";
          }
          if (player.playerId) {
            action.collect = 1;
            action.collectName = player.playerName;
            action.collectPlayerId = player.playerId;
          }
          action.saveAction = true;
        } else {
          action.collect = null;
          action.collectName = null;
          action.collectPlayerId = null;
        }

        return action;
      },
    },
  },
  {
    active: true,
    configurable: false,
    dependencies: [],
    inputIndex: 8,
    actionType: "shot",
    input: "whistlePossessionTeam",
    showDivisionRole: true,
    valueField: "whistlePossessionTeamId",
    inputType: "team",
    inputLabel: "awarded to team",
    requestText: "awarded to",
    configText: "select which team gets the ball",
    optional: false,
    editable: false,
    check: {
      showInput({ action }) {
        return action.shotPossession === "referee";
      },
    },
    decorate: {
      decorateAction({ action, team }) {
        if (team) {
          if (action.possessionTeamId !== team.teamId) {
            action.changeOfPossession = 1;
            action.shotPossessionFinal = "lost";
          } else {
            action.shotPossessionFinal = "retained";
          }
          action.possessionTeamId = team.teamId;
          action.whistlePossessionTeamId = team.teamId;
        } else {
          action.possessionTeamId = action.attackTeamId;
          action.whistlePossessionTeamId = null;
          action.changeOfPossession = null;
          action.shotPossessionFinal = null;
        }
        return action;
      },
    },
  },
  {
    active: true,
    configurable: false,
    dependencies: ["whistlePossessionTeam"],
    inputIndex: 9,
    actionType: "shot",
    input: "whistleType",
    valueField: "whistleType",
    inputType: "string",
    inputLabel: "ref's decision",
    requestText: "type of whistle",
    configText: "record the outcome of the decision",
    adjustableOptions: ["all"],
    optional: false,
    editable: false,
    check: {
      showInput({ action }) {
        return action.shotPossession === "referee";
      },
    },
    filterOptions: {
      filterOptions({ action }) {
        if (action.possessionTeamId === action.attackTeamId) {
          return ["outball", "restart", "freePass", "penalty"];
        } else {
          return ["outball", "restart"];
        }
      },
    },
    decorate: {
      decorateAction({ action, value }) {
        action.whistleType = value;
        action.clockStatus = "clockStopped";
        switch (value) {
          case "freePass":
            action.freePassPending = true;
            action.penaltyPending = false;
            break;
          case "penalty":
            action.penaltyPending = true;
            action.freePassPending = false;
            break;
          default:
            action.freePassPending = false;
            action.penaltyPending = false;
        }
        return action;
      },
    },
    colours: {
      getOptionColours() {
        return {
          colour: "#000000",
          textColour: "#FFFFFF",
        };
      },
    },
  },
  {
    inputId: "whistleCommand",
    inputType: "actionType",
    inputIndex: 0,
    wizzardCommand: "whistle",
    inputLabel: "whistle",
    configurable: false,
    inputTeamKey: null,
    configHeader: "configure referee actions capture",
    iconType: "whistle",
    clockStatus: "clockRunning",
    // showOptionsInWizzard: true,
    decorate: {
      decorateAction({ action }) {
        action.actionType = "whistle";
        action.clockStatus = "clockStopped";
        return action;
      },
    },
    check: {
      showInput({ action }) {
        return action.clockStatus === "clockRunning";
      },
    },
  },
];
