const errorColours = {
  colour: 'red',
  textColour: 'white',
  borderColour: 'black',
};

export const wizzardCommands = [
  {
    inputType: 'actionType',
    inputIndex: 0,
    wizzardCommand: 'penaltyShot',
    inputLabel: 'penalty',
    targetInputs: 'shot',
    configurable: false,
    inputTeamKey: 'attackTeamId',
    inlineIconType: 'shot',
    getColours: ({ teams, action }) => {
      const attackTeam = teams.find((t) => t.teamId === action.attackTeamId);
      return attackTeam
        ? {
            colour: attackTeam.colour,
            textColour: attackTeam.textColour,
          }
        : errorColours;
    },
    clockStatus: 'clockRunning',
    decorateAction: ({ action }) => {
      action.actionType = 'shot';
      action.shotType = 'penalty';
      action.penaltyPending = false;
      action.shot = 1;
      action.teamId = action.attackTeamId;
      return action;
    },
    showInput: ({ action, actions }) => {
      if (
        actions.length &&
        action.clockStatus === 'clockRunning' &&
        actions[actions.length - 1].penaltyPending
      ) {
        return true;
      } else {
        return false;
      }
    },
  },
  {
    inputType: 'actionType',
    inputIndex: 0,
    wizzardCommand: 'forceSub',
    inputLabel: 'forced sub',
    targetInputs: 'substitution',
    startInput: 'playerIn',
    configurable: false,
    clockStatus: 'clockStopped',

    inputTeamKey: 'substitutionTeamId',
    iconType: 'substitution',

    decorateAction: ({ action, actions }) => {
      const previousAction = actions[actions.length - 1];
      action.substitutionTeamId = previousAction.cardTeamId;
      action.teamId = previousAction.cardTeamId;
      action.substitutionGender = previousAction.cardGender;
      action.playerOutId = previousAction.cardPlayerId;
      action.actionType = 'substitution';
      action.forceSubPending = null;
      return action;
    },

    getColours: ({ teams, action }) => {
      const possessionTeam = teams.find(
        (t) => t.teamId === action.possessionTeamId,
      );
      return possessionTeam
        ? {
            colour: possessionTeam.colour,
            textColour: possessionTeam.textColour,
          }
        : errorColours;
    },

    showInput: ({ action }) => {
      return action.forceSubPending;
    },
  },
  {
    inputType: 'actionType',
    inputIndex: 0,
    wizzardCommand: 'freePass',
    inputLabel: 'free pass',
    targetInputs: 'shot',
    configurable: false,
    inlineIconType: 'shot',

    inputTeamKey: 'attackTeamId',

    getColours: ({ teams, action }) => {
      const attackTeam = teams.find((t) => t.teamId === action.attackTeamId);
      return attackTeam
        ? {
            colour: attackTeam.colour,
            textColour: attackTeam.textColour,
          }
        : errorColours;
    },
    clockStatus: 'clockRunning',

    decorateAction: ({ action }) => {
      action.actionType = 'shot';
      action.shotType = 'freePass';
      action.freePassPending = false;
      action.shot = 1;
      action.teamId = action.attackTeamId;
      return action;
    },

    showInput: ({ action, actions }) => {
      if (!actions.length) {
        return false;
      } else {
        return (
          actions[actions.length - 1].freePassPending &&
          actions[actions.length - 1].actionType === 'resume' &&
          action.clockStatus === 'clockRunning'
        );
      }
    },
  },
  {
    inputType: 'actionType',
    inputIndex: 0,
    wizzardCommand: 'startMatch',
    inputLabel: 'start match',
    clockStatus: 'matchNotStarted',
    configurable: false,

    inputTeamKey: 'attackTeamId',
    inlineIconType: 'whistle',

    decorateAction: ({ action }) => {
      action.actionType = 'startMatch';
      action.comment = 'match started';
      action.clockStatus = 'clockRunning';
      action.saveAction = true;
      action.startOfPeriod = 1;
      action.matchPeriod = 1;
      action.startAttackIndex = 1;
      return action;
    },
    actionMessage: () => {
      const message = 'match started';
      return message;
    },

    getColours: ({ teams, action }) => {
      const attackTeam = teams.find((t) => t.teamId === action.attackTeamId);
      return attackTeam
        ? {
            colour: attackTeam.colour,
            textColour: attackTeam.textColour,
          }
        : errorColours;
    },

    showInput: ({ action, match }) => {
      return (
        match.startTeamId &&
        !match.matchComplete &&
        action.clockStatus === 'matchNotStarted'
      );
    },
  },
  {
    inputType: 'actionType',
    inputIndex: 0,
    wizzardCommand: 'startPeriod',
    inputLabel: 'start period',

    check: ({ match }) => {
      return match.catpureRealTime;
    },

    inputText: 'start period',
    keyShortcut: 'KeyN',
    clockStatus: 'clockStopped',
    configurable: false,

    inputTeamKey: 'attackTeamId',
    inlineIconType: 'whistle',

    decorateAction: ({ action }) => {
      action.actionType = 'startPeriod';
      action.comment = `start period ${action.matchPeriod}`;
      action.clockStatus = 'clockRunning';
      action.startOfPeriod = 1;
      action.startAttackIndex = action.attackIndex;
      action.saveAction = true;
      return action;
    },
    actionMessage: () => {
      const message = 'period started';
      return message;
    },

    getColours: ({ teams, action }) => {
      const attackTeam = teams.find((t) => t.teamId === action.attackTeamId);
      return attackTeam
        ? {
            colour: attackTeam.colour,
            textColour: attackTeam.textColour,
          }
        : errorColours;
    },

    showInput: ({ action, actions, match }) => {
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
        action.clockStatus !== 'matchNotStarted' &&
        action.clockStatus !== 'goldenGoalPending' &&
        !match.matchComplete
      );
    },
  },
  {
    inputType: 'actionType',
    inputIndex: 0,
    wizzardCommand: 'startTeam',
    clockStatus: 'matchNotStarted',
    inputLabel: 'set start team',
    configurable: false,

    inputTeamKey: 'attackTeamId',

    decorateAction: ({ action }) => {
      action.actionType = 'startTeam';
      return action;
    },

    getColours: () => {
      return {
        colour: 'black',
        textColour: 'white',
        borderColour: 'black',
      };
    },

    showInput: ({ match }) => {
      return !match.startTeamId;
    },
  },
  {
    inputType: 'actionType',
    inputIndex: 0,
    wizzardCommand: 'shot',
    inputLabel: 'shot',
    clockStatus: 'clockRunning',
    configurable: true,

    inputTeamKey: 'attackTeamId',
    configHeader: 'configure shot data collection',
    inlineIconType: 'missedShot',

    showInput: ({ action }) => {
      return (
        action.clockStatus === 'clockRunning' &&
        action.possessionTeamId === action.attackTeamId
      );
    },

    decorateAction: ({ action }) => {
      action.actionType = 'shot';
      action.freePassPending = false;
      action.shot = 1;
      action.teamId = action.attackTeamId;
      return action;
    },

    getColours: ({ teams, action }) => {
      const attackTeam = teams.find((t) => t.teamId === action.attackTeamId);
      return attackTeam
        ? {
            colour: attackTeam.colour,
            textColour: attackTeam.textColour,
          }
        : errorColours;
    },
  },
  {
    inputType: 'actionType',
    inputIndex: 0,
    wizzardCommand: 'whistle',
    inputLabel: 'whistle',
    configurable: false,

    inputTeamKey: null,
    configHeader: 'configure referee actions capture',
    iconType: 'whistle',
    clockStatus: 'clockRunning',

    decorateAction: ({ action }) => {
      action.actionType = 'whistle';
      action.clockStatus = 'clockRunning';
      return action;
    },

    showInput: ({ action }) => {
      return action.clockStatus === 'clockRunning';
    },
  },
  {
    inputType: 'actionType',
    inputIndex: 0,
    wizzardCommand: 'steal',
    inputLabel: 'steal',
    configurable: false,

    getInputTeamKeyTeamId: ({ action, teams }) => {
      return teams.find((t) => t.teamId !== action.possessionTeamId).teamId;
    },

    configHeader: 'configure steal data collection',
    inlineIconType: 'steal',

    getColours: ({ action, teams }) => {
      return {
        colour: teams.find((t) => t.teamId !== action.possessionTeamId).colour,
        textColour: teams.find((t) => t.teamId !== action.possessionTeamId)
          .textColour,
      };
    },
    clockStatus: 'clockRunning',

    decorateAction: ({ action, match }) => {
      action.actionType = 'steal';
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

    showInput: ({ action }) => {
      return action.clockStatus === 'clockRunning';
    },
  },
  {
    inputType: 'actionType',
    inputIndex: 0,
    wizzardCommand: 'ballOver',
    inputLabel: 'attack',
    inlineIconType: 'ballOver',
    clockStatus: 'clockRunning',

    inputTeamKey: 'defenceTeamId',
    configurable: false,

    decorateAction: ({ action, match }) => {
      action.actionType = 'ballOver';
      action.clockStatus = 'clockRunning';
      action.lastActionOfAttack = true;
      action.startAttackIndex = action.attackIndex + 1;
      action.saveAction = true;
      action.teamId =
        match.homeTeamId === action.attackTeamId
          ? match.awayTeamId
          : match.homeTeamId;
      return action;
    },

    getColours: ({ action, teams }) => {
      if (action.attackTeamId === action.possessionTeamId) {
        return {
          colour: teams.find((t) => t.teamId !== action.possessionTeamId)
            .colour,
          textColour: teams.find((t) => t.teamId !== action.possessionTeamId)
            .textColour,
        };
      } else {
        return {
          colour: teams.find((t) => t.teamId === action.possessionTeamId)
            .colour,
          textColour: teams.find((t) => t.teamId === action.possessionTeamId)
            .textColour,
        };
      }
    },

    showInput: ({ action }) => {
      return action.clockStatus === 'clockRunning';
    },
  },
  {
    inputType: 'actionType',
    inputIndex: 0,
    wizzardCommand: 'resume',
    inputLabel: 'resume',
    panelItem: false,
    clockStatus: 'clockStopped',
    configurable: false,

    inputTeamKey: 'possessionTeamId',
    inlineIconType: 'whistle',

    showInput: ({ actions, action }) => {
      if (action.clockStatus === 'clockRunning') return false;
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

    decorateAction: ({ action }) => {
      action.actionType = 'resume';
      action.clockStatus = 'clockRunning';
      action.saveAction = true;
      return action;
    },

    getColours: ({ teams, action }) => {
      if (teams && action.possessionTeamId) {
        return {
          colour: teams.find((t) => t.teamId === action.possessionTeamId)
            .colour,
          textColour: teams.find((t) => t.teamId === action.possessionTeamId)
            .textColour,
        };
      } else {
        return {
          colour: '',
          textColour: '',
        };
      }
    },
  },
  {
    inputType: 'actionType',
    inputIndex: 0,
    wizzardCommand: 'giveCard',
    inputLabel: 'card',
    panelItem: false,
    keyShortcut: 'KeyC',
    clockStatus: 'clockStopped',
    configurable: false,

    inputTeamKey: null,
    iconType: 'giveCard',
    resultText: null,
    inputText: 'card',

    decorateAction: ({ action }) => {
      action.actionType = 'giveCard';
      action.cardGiven = 1;
      return action;
    },

    showInput: ({ action }) => {
      return action.clockStatus === 'clockStopped';
    },
  },
  {
    inputType: 'actionType',
    inputIndex: 0,
    wizzardCommand: 'timeOut',
    inputLabel: 'time out',
    panelItem: false,
    keyShortcut: 'KeyT',
    clockStatus: 'clockStopped',
    configurable: false,

    inputTeamKey: null,
    iconType: 'hourGlass',
    inputText: 'time out',

    decorateAction: ({ action }) => {
      action.actionType = 'timeOut';
      action.timeOut = 1;
      return action;
    },

    showInput: ({ action, match }) => {
      return action.clockStatus === 'clockStopped' && !match.matchComplete;
    },
  },
  {
    inputType: 'actionType',
    inputIndex: 0,
    wizzardCommand: 'substitution',
    inputLabel: 'sub',
    clockStatus: 'clockStopped',
    iconType: 'substitution',
    keyShortcut: 'KeyS',
    panelItem: false,

    inputTeamKey: null,
    inputText: 'make sub',

    decorateAction: ({ action, teams }) => {
      action.actionType = 'substitution';
      action.clockStatus = 'clockStopped';
      const teamsWithPlayers = teams.filter((t) => t.hasPlayers);
      if (teamsWithPlayers.length === 1) {
        action.teamId = teamsWithPlayers[0].teamId;
        action.substitutionTeamId = teamsWithPlayers[0].teamId;
        return action;
      } else {
        return action;
      }
    },

    showInput: ({ action, match }) => {
      return action.clockStatus === 'clockStopped' && !match.matchComplete;
    },
  },
  {
    inputType: 'actionType',
    inputIndex: 0,
    wizzardCommand: 'endPeriod',
    inputLabel: 'end period',
    panelItem: true,
    keyShortcut: 'KeyE',
    inputText: 'end period',
    clockStatus: 'clockRunning',
    hideInWizzard: true,
    inputTeamKey: null,
    configurable: false,

    decorateAction: ({ action, match, actions }) => {
      action.actionType = 'endPeriod';
      action.lastActionOfAttack = true;
      action.endOfPeriod = 1;
      action.comment = `end period ${action.matchPeriod}`;
      action.saveAction = true;
      action.clockStatus = 'clockStopped';
      const matchPeriod = action.matchPeriod + 1;
      if (match.matchPeriods < matchPeriod) {
        if (!match.playGoldenGoal) {
          action.matchComplete = true;
          action.comment = `end of match`;
        } else {
          const scoreDiff = actions.reduce((acc, val) => {
            return val.goal
              ? val.attackTeam === 'home'
                ? acc + 1
                : acc - 1
              : acc;
          }, 0);
          if (!scoreDiff) {
            action.clockStatus = 'goldenGoalPending';
            action.comment = 'golden goal pending';
          } else {
            action.matchComplete = true;
            action.comment = `end of match`;
          }
        }
      }
      return action;
    },

    showInput: ({ actions }) => {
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
  {
    inputType: 'actionType',
    inputIndex: 0,
    wizzardCommand: 'setUpGoldenGoal',
    inputLabel: 'set up GG',
    panelItem: false,
    inputText: 'set up golden goal',
    clockStatus: 'clockStopped',
    inputTeamKey: null,

    configurable: false,

    decorateAction: ({ action }) => {
      action.clockStatus = 'clockStopped';
      action.goldenGoal = true;
      return action;
    },

    getColours: () => {
      return {
        colour: 'black',
        textColour: 'white',
        borderColour: 'black',
      };
    },

    showInput: ({ action }) => {
      return action.clockStatus === 'goldenGoalPending';
    },
  },
];
