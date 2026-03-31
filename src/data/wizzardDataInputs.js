export const wizzardDataInputs = [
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
    valueField: "whistlePossessionTeamId",
    inputType: "team",
    inputLabel: "awarded to team",
    requestText: "awarded to",
    configText: "select which team gets the ball",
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
          action.whistlePossessionTeamId = action.possessionTeamId;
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
    requestText: "starting team",
    configText: "match start team",
    optional: false,
    editable: false,
    decorate: {
      decorateAction({ action, team }) {
        action.startTeamId = team.teamId;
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
    iconType: "card",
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
        return [
          { type: "red", colour: "red", forceSubPending: false },
          { type: "yellow", colour: "yellow", forceSubPending: false },
        ].map((c) => c.type);
      },
    },
    decorate: {
      decorateAction({ action, value }) {
        const cardTypeObject = [
          { type: "red", colour: "red", forceSubPending: false },
          { type: "yellow", colour: "yellow", forceSubPending: false },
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
    active: false,
    configurable: true,
    dependencies: [],
    inputIndex: 2,
    actionType: "shot",
    input: "shotType",
    valueField: "shotType",
    inputType: "string",
    inputLabel: "shot type",
    requestText: "shot type",
    configText: "enter shot type from list",
    optional: false,
    adjustableOptions: ["open", "freePass", "penalty"],
    editable: false,
    check: {
      showInput({ action }) {
        return action.shotType ? false : true;
      },
    },
    decorate: {
      decorateAction({ action, value }) {
        action.shotType = value;
        return action;
      },
    },
    filterOptions: {
      filterOptions({ actions, action }) {
        const penaltyPending = actions.reduce((acc, val) => {
          return val.actionIndex === action.actionIndex - 1
            ? val.penaltyPending
            : acc;
        }, false);

        const freePassPending = actions.reduce((acc, val) => {
          return val.actionIndex === action.actionIndex - 1
            ? val.freePassPending
            : acc;
        }, false);
        const filteredOptions = ["open"];
        if (penaltyPending) {
          filteredOptions.push("penalty");
        }
        if (freePassPending) {
          filteredOptions.push("freePass");
        }
        return filteredOptions;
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
    requestText: "type of whistle",
    configText: "record the outcome of the decision",
    optional: false,
    editable: false,
    // iconType: "whistle",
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
    optionsIcons: ["ball", "shot", "missedShot", "steal", "steal"],
    adjustableOptions: ["hit", "missed", "blocked"],
    editable: false,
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
    requestText: "collect result",
    configText: "collect result",
    optional: false,
    options: ["retained", "lost", "referee"],
    editable: false,
    filterOptions: {
      filterOptions({ match }) {
        return match.captureWhistles
          ? ["retained", "lost", "referee"]
          : ["retained", "lost"];
      },
    },
    check: {
      showInput({ action }) {
        return action.goal === 1 ? false : true;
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
    optional: true,
    editable: true,
    check: {
      showInput({ action }) {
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
      showInput({ action }) {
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
          action.whistlePossessionTeamId = action.possessionTeamId;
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
];
