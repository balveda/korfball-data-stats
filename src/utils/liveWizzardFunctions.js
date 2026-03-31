import { nanoid } from "nanoid";

import { getOptionLabel } from "../data/dataLabels";
import { ADD_NEW_ACTION_TO_WIZZARD } from "./../hooks/wizzardTypes";

import {
  convertToMinutes,
  getDivisionLabelsForBaseAction,
} from "./liveWizzardHelperFunctions";

export const createFirstAction = ({ match }) => {
  const action = createBaseAction({ match, actions: [] });
  action.actionType = "startMatchCapture";
  action.comment = "match ready to start";
  action.clockStatus = "matchNotStarted";
  action.actionDuration = 0;
  action.addToMatchTime = 0;
  action.createdAt = 0;
  action.matchTime = 0;
  action.competitionId = match.competitionId;
  action.actionIndex = 0;
  action.attackIndex = 0;
  action.matchTimeInPeriod = 0;
  return action;
};

export const createBaseAction = ({ match, actions, competition }) => {
  const lastAction = actions.length ? actions[actions.length - 1] : null;
  const maxActionIndex = lastAction ? lastAction.actionIndex : 0;
  const maxFinishedAttackIndex = actions.reduce((acc, val) => {
    return val.lastActionOfAttack && val.attackIndex > acc
      ? val.attackIndex
      : acc;
  }, 0);

  let matchPeriod = actions.reduce((acc, val) => {
    return val.endOfPeriod ? acc + val.endOfPeriod : acc;
  }, 1);

  const baseAction = {
    competitionId: match.competitionId,
    actionIndex: maxActionIndex + 1,
    attackIndex: maxFinishedAttackIndex + 1,
    startAttackIndex: lastAction?.goal ? maxFinishedAttackIndex + 1 : undefined,
    matchPeriod,
    matchId: match.matchId,
    homeTeam: match.homeTeam,
    awayTeam: match.awayTeam,
    homeTeamId: match.homeTeamId,
    awayTeamId: match.awayTeamId,
    currentInputIndex: 0,
    actionDuration: 0,
    addToMatchTime: 0,
    actionId: nanoid(),
    clockStatus: lastAction ? lastAction.clockStatus : "matchNotStarted",
    penaltyPending: lastAction
      ? lastAction.clockStatus === "clockStopped" && lastAction.penaltyPending
      : null,
    freePassPending: lastAction
      ? lastAction.clockStatus === "clockStopped" && lastAction.freePassPending
      : null,
    forceSubPending: lastAction ? lastAction.forceSubPending : null,
    actionNotComplete: true,
  };

  const divisionLabels = getDivisionLabelsForBaseAction({
    lastAction,
    baseAction,
    actions,
    match,
    competition,
  });
  Object.assign(baseAction, divisionLabels);
  return baseAction;
};

export const getCurrentPlayerPositions = ({ players, actions }) => {
  const currentPlayers = [
    ...players.map((p) => {
      p.divisionLabel = p.startingPosition;
      return p;
    }),
  ];
  const subActions = actions.filter((a) => a.actionType === "substitution");
  if (subActions.length) {
    subActions.forEach((action) => {
      const playerOut = currentPlayers.find(
        (player) => player.playerId === action.playerOutId
      );
      const playerOutDivisionLabel = playerOut.divisionLabel;
      const playerIn = currentPlayers.find(
        (player) => player.playerId === action.playerInId
      );
      playerIn.divisionLabel = playerOutDivisionLabel;
      playerOut.divisionLabel = `${playerOutDivisionLabel.substring(0, 4)}Sub`;
    });
  }

  currentPlayers.sort((a, b) => {
    if (a.playerGender === b.playerGender) {
      return a.shirtInteger < b.shirtInteger ? -1 : 1;
    } else {
      return a.playerGender < b.playerGender ? -1 : 1;
    }
  });
  return currentPlayers;
};

export const getMatchTimeFromActions = ({ actions }) => {
  const action = actions[0];
  const periodFirstAction = actions.find(
    (a) => a.matchPeriod === action.matchPeriod && a.startOfPeriod
  );
  let clockTime;
  if (action.matchPeriod && periodFirstAction) {
    const timeInPeriod = action.createdAt - periodFirstAction.createdAt;
    clockTime = convertToMinutes(timeInPeriod);
  } else {
    clockTime = convertToMinutes(0);
  }

  return clockTime;
};

export const getLiveActionTimingObject = ({ newAction, actions }) => {
  const timingObject = {};
  if (actions.length && actions.length > 0) {
    const previousAction = actions[actions.length - 1];
    timingObject.actionDuration = newAction.startOfPeriod
      ? 0
      : newAction.matchTimeSeconds - previousAction.matchTimeSeconds;
    timingObject.addToMatchTime =
      previousAction.clockStatus === "clockRunning"
        ? timingObject.actionDuration
        : 0;
    timingObject.matchTime =
      actions.reduce((acc, val) => {
        return acc + val.addToMatchTime;
      }, 0) + timingObject.addToMatchTime;
    timingObject.matchTimeInPeriod = actions.reduce((acc, val) => {
      return val.matchPeriod === newAction.matchPeriod
        ? acc + val.addToMatchTime
        : acc;
    }, timingObject.addToMatchTime);
  } else {
    timingObject.actionDuration = 0;
    timingObject.addToMatchTime = 0;
    timingObject.matchTime = 0;
    timingObject.matchTimeInPeriod = 0;
  }
  return timingObject;
};

export const getCurrentPlayersFromString = ({
  action,
  playersSelectString,
  basePlayers,
  actions,
}) => {
  const players = [
    ...getCurrentPlayerPositions({
      players: JSON.parse(JSON.stringify(basePlayers)),
      actions,
    }),
  ];
  return [
    ...selectPlayersFromString({
      action,
      playersSelectString,
      players,
    }).map((p) => {
      p.key = p.playerId;
      return p;
    }),
  ];
};

export const selectPlayersFromString = ({
  action,
  playersSelectString,
  players,
  showAllSubPlayers = false,
}) => {
  let divisionLabel;
  switch (playersSelectString) {
    case "awayA":
    case "awayD":
    case "homeA":
    case "homeD":
      return [
        ...players.filter((p) => p.divisionLabel === playersSelectString),
      ];
    case "defendingPlayerGenderOfActionPlayer":
      return [
        ...players
          .filter((p) => p.divisionLabel === action.defenceDivision)
          .map((player, index) => {
            player.slotNumber = index + 1;
            player.inputDisabled = player.playerGender !== action.playerGender;
            return player;
          }),
      ];
    case "attackPlayers":
      return [
        ...players
          .filter((p) => p.divisionLabel === action.attackDivision)
          .map((player, index) => {
            player.slotNumber = index + 1;
            return player;
          }),
      ];
    case "defencePlayers":
      return [
        ...players
          .filter((p) => p.divisionLabel === action.defenceDivision)
          .map((player, index) => {
            player.slotNumber = index + 1;
            return player;
          }),
      ];
    case "attackOtherEnd":
      divisionLabel =
        action.attackTeam === "home"
          ? `away${action.defenceDivision.substring(4, 5) === "A" ? "D" : "A"}`
          : `home${action.defenceDivision.substring(4, 5) === "A" ? "D" : "A"}`;

      return [
        ...players
          .filter((p) => p.divisionLabel === divisionLabel)
          .map((player, index) => {
            player.slotNumber = index + 1;
            return player;
          }),
      ];
    case "defenceOtherEnd":
      divisionLabel =
        action.attackTeam === "home"
          ? `home${action.attackDivision.substring(4, 5) === "A" ? "D" : "A"}`
          : `away${action.attackDivision.substring(4, 5) === "A" ? "D" : "A"}`;
      return [
        ...players
          .filter((p) => p.divisionLabel === divisionLabel)
          .map((player, index) => {
            player.slotNumber = index + 1;
            return player;
          }),
      ];
    case "attackingPlayersNotShootingPlayer":
      return [
        ...players
          .filter((p) => p.divisionLabel === action.attackDivision)
          .map((player, index) => {
            player.slotNumber = index + 1;
            player.inputDisabled = player.playerId === action.shootingPlayerId;
            return player;
          }),
      ];

    case "nonPossessionPlayers":
      return action.possessionTeamId === action.attackTeamId
        ? [
            ...players
              .filter((p) => p.divisionLabel === action.defenceDivision)
              .map((p, i) => {
                p.slotNumber = i + 1;
                return p;
              }),
          ]
        : [
            ...players
              .filter((p) => p.divisionLabel === action.attackDivision)
              .map((p, i) => {
                p.slotNumber = i + 1;
                return p;
              }),
          ];
    case "possessionPlayers":
      return action.possessionTeamId === action.attackTeamId
        ? [
            ...players
              .filter((p) => p.divisionLabel === action.attackDivision)
              .map((p, i) => {
                p.slotNumber = i + 1;
                return p;
              }),
          ]
        : [
            ...players
              .filter((p) => p.divisionLabel === action.defenceDivision)
              .map((p, i) => {
                p.slotNumber = i + 1;
                return p;
              }),
          ];

    case "playerOut":
      return [
        ...players
          .filter(
            (p) =>
              p.teamId === action.substitutionTeamId &&
              p.divisionLabel.substring(4, 7) !== "Sub" &&
              (showAllSubPlayers ||
                p.playerGender === action.substitutionGender)
          )
          .map((player, index) => {
            player.slotNumber = index + 1;
            return player;
          }),
      ];
    case "playerIn":
      return [
        ...players
          .filter(
            (p) =>
              p.divisionLabel.substring(4, 7) === "Sub" &&
              p.teamId === action.substitutionTeamId &&
              (showAllSubPlayers ||
                p.playerGender === action.substitutionGender)
          )
          .map((player, index) => {
            player.slotNumber = index + 1;
            return player;
          }),
      ];
    case "cardedPlayer":
      return [
        ...players
          .filter(
            (p) =>
              p.teamId === action.cardTeamId &&
              p.playerGender === action.cardGender &&
              p.divisionLabel.substring(4, 7) !== "Sub"
          )
          .map((player, index) => {
            player.slotNumber = index + 1;
            return player;
          }),
      ];

    default:
      console.warn("UNRECOGNISED PLAYERS SELECT STRING", playersSelectString);
  }
};

export const getLiveInputOptions = ({
  action,
  inputObject,
  teams,
  basePlayers,
  allActions,
  competition,
  match,
}) => {
  switch (inputObject.inputType) {
    case "player": {
      const currentPlayers = [
        ...getCurrentPlayerPositions({
          players: JSON.parse(JSON.stringify(basePlayers)),
          actions: allActions,
        }),
      ];
      const inputPlayers = [
        ...selectPlayersFromString({
          action,
          playersSelectString: inputObject.playersSelectString,
          players: currentPlayers,
        }).map((o) => {
          o.key = o.playerId;
          o.inputType = inputObject.inputType;
          o.input = inputObject.input;
          o.currentInputIndex = inputObject.inputIndex;
          o.actionType = inputObject.actionType;
          o.inputLabel = `${o.shirtInteger ? o.shirtInteger : ""} ${
            o.playerName
          }`;
          o.player = o;
          return { ...inputObject, ...o };
        }),
      ];
      return inputPlayers;
    }
    case "team":
      return teams.map((o, index) => {
        o.key = o.teamId;
        o.inputType = inputObject.inputType;
        o.requestText = inputObject.requestText;
        o.input = inputObject.input;
        o.currentInputIndex = inputObject.inputIndex;
        o.actionType = inputObject.actionType;
        o.slotNumber = index + 1;
        o.showDivisionRole = inputObject.showDivisionRole;
        o.inputLabel = o.teamName;

        return { ...inputObject, ...o };
      });
    case "string": {
      const options = inputObject.options
        ? inputObject.options
        : inputObject.filterOptions.filterOptions({
            match,
            action,
            competition,
            actions: allActions,
          });
      return options.map((option, index) => {
        return {
          ...inputObject,
          key: option,
          value: option,
          inputType: inputObject.inputType,
          input: inputObject.input,
          iconType: inputObject.optionsIcons
            ? inputObject.optionsIcons[inputObject.options.indexOf(option)]
            : inputObject.iconType,
          currentInputIndex: inputObject.inputIndex,
          actionType: inputObject.actionType,
          inputLabel: getOptionLabel(option),
          option,
          slotNumber: index + 1,

          inputTeamKey: inputObject.inputTeamKeyFunction
            ? inputObject.inputTeamKeyFunction.getTeamKey({
                action,
                teams,
                option,
              })
            : inputObject.inputTeamKey,
        };
      });
    }
    case "division": {
      const teamId = action.goldenGoalStartTeamId;
      const players = getCurrentPlayerPositions({
        players: basePlayers.filter((p) => p.teamId === teamId),
        actions: allActions.filter((a) => a.substitutionTeamId === teamId),
      }).filter((p) => p.divisionLabel.substring(4, 7) !== "Sub");
      const divisionLabels = players.reduce((acc, val) => {
        if (!acc.includes(val.divisionLabel)) {
          acc.push(val.divisionLabel);
        }
        return acc;
      }, []);
      return [
        {
          ...inputObject,
          inputType: "division",
          input: inputObject.input,
          currentInputIndex: inputObject.inputIndex,
          actionType: inputObject.actionType,
          optionString: divisionLabels[0],
          option: divisionLabels[0],
          divisionLabel: divisionLabels[0],
          key: "division1",
          teamId,
          playerNumbers: players
            .filter((p) => p.divisionLabel === divisionLabels[0])
            .map((p) => p.shirtInteger),
          slotNumber: 1,
        },
        {
          ...inputObject,
          inputType: "division",
          input: inputObject.input,
          currentInputIndex: inputObject.inputIndex,
          actionType: inputObject.actionType,
          optionString: divisionLabels[1],
          option: divisionLabels[1],
          divisionLabel: divisionLabels[1],
          key: "division2",
          teamId,
          playerNumbers: players
            .filter((p) => p.divisionLabel === divisionLabels[1])
            .map((p) => p.shirtInteger),
          slotNumber: 2,
        },
      ];
    }
    default:
      console.warn("UNKNOWN INPUT TYPE", inputObject.inputTypes);
      return [];
  }
};

export const getLiveWizzardStateInputs = ({
  wizzardState,
  allActions,
  players,
  teams,
  match,
  competition,
  allWizzardCommands,
}) => {
  const newAction = wizzardState.length
    ? wizzardState[wizzardState.length - 1]
    : null;
  if (!newAction) return [];
  const currentInputIndex = newAction ? newAction.currentInputIndex : 0;
  const actionType = newAction ? newAction.actionType : null;

  if (actionType) {
    const inputObject =
      actionType && currentInputIndex
        ? allWizzardCommands.find(
            (d) =>
              d.actionType === actionType && d.inputIndex === currentInputIndex
          )
        : null;

    if (!inputObject) {
      return [];
    }

    const options = getLiveInputOptions({
      inputObject,
      basePlayers: players,
      teams,
      allActions,
      action: newAction,
      match,
      competition,
    });

    return options;
  } else {
    const newWizzardInputs = filterWizzardInputsByConfig({
      newAction,
      match,
      allActions,
      currentInputIndex,
      allWizzardCommands,
    });
    return newWizzardInputs.map((inputObject, index) => {
      const addToIndex =
        newAction.attackTeamId !== newAction.possessionTeamId &&
        newAction.clockStatus === "clockRunning"
          ? 2
          : 1;
      inputObject.slotNumber = index + addToIndex;
      inputObject.inputTeamKey = inputObject.inputTeamKeyFunction
        ? inputObject.inputTeamKeyFunction.getTeamKey({ action: newAction })
        : inputObject.inputTeamKey;
      return inputObject;
    });
  }
};

const filterWizzardInputsByConfig = ({
  newWizzardAction,
  match,
  actions,
  currentInputIndex,
  allWizzardCommands,
}) => {
  if (!newWizzardAction) return [];
  const newWizzardInputs = allWizzardCommands
    .filter(
      (inputObject) => !inputObject.hideInWizzard && !inputObject.inputDisabled
    )
    .filter((inputObject) => inputObject.inputIndex === currentInputIndex)
    .map((inputObject) => {
      inputObject.inputTeamKey = inputObject.inputTeamKeyFunction
        ? inputObject.inputTeamKeyFunction.getTeamKey({
            action: newWizzardAction,
          })
        : inputObject.inputTeamKey;
      return inputObject;
    })
    .filter((inputObject) => {
      const show = inputObject.check
        ? inputObject.check.showInput({
            action: newWizzardAction,
            actions,
            match,
          })
        : true;

      return show;
    });
  return newWizzardInputs;
};

const filterWizzardInputsForSoloTeamCapture = ({
  newWizzardAction,
  // match,
  // actions,
  currentInputIndex,
  allWizzardCommands,
}) => {
  // const { captureSoloTeamId } = match;
  if (!newWizzardAction) return [];

  const soloTeamCaptureInputs = [
    {
      inputId: "startMatchCommand",
      checkClockStatus: ["clockStopped"],
    },
    {
      inputId: "startPeriodCommand",
      checkClockStatus: ["clockStopped"],
    },
    {
      inputId: "shotCommand",
      checkClockStatus: ["clockRunning"],
    },
    {
      inputId: "substitutionCommand",
      checkClockStatus: ["clockStopped"],
    },
    {
      inputId: "endPeriodCommand",
      checkClockStatus: ["clockRunning"],
    },
    {
      inputId: "whistleCommand",
      checkClockStatus: ["clockRunning"],
    },
    {
      inputId: "goalOtherEndCommand",
      checkClockStatus: ["clockRunning"],
    },
  ];

  const actionTypes = allWizzardCommands
    .filter((inputObject) =>
      soloTeamCaptureInputs.map((i) => i.inputId).includes(inputObject.inputId)
    )
    .map((i) => i.wizzardCommand);

  const newWizzardInputs = allWizzardCommands
    .filter(
      (inputObject) =>
        soloTeamCaptureInputs
          .map((i) => i.inputId)
          .includes(inputObject.inputId) ||
        actionTypes.includes(inputObject.actionType)
    )
    .filter((inputObject) => inputObject.inputIndex === currentInputIndex)
    .filter((inputObject) => {
      const captureInput = soloTeamCaptureInputs.find(
        (i) => i.inputId === inputObject.inputId
      );
      return captureInput
        ? captureInput.checkClockStatus.includes(
            newWizzardAction.clockStatus
          ) || newWizzardAction.clockStatus === "matchNotStarted"
        : true;
    });

  return newWizzardInputs;
};

export const getLiveWizzardInputs = ({
  match,
  allWizzardCommands,
  newWizzardAction,
  currentInputIndex,
  actions,
}) => {
  const newWizzardInputs = !match.captureSoloTeamId
    ? filterWizzardInputsByConfig({
        newWizzardAction,
        match,
        currentInputIndex,
        allWizzardCommands,
        actions,
      })
    : filterWizzardInputsForSoloTeamCapture({
        newWizzardAction,
        match,
        currentInputIndex,
        allWizzardCommands,
        actions,
      });

  return newWizzardInputs;
};

export const getNewActionFromWizzardCommand = ({
  wizzardCommand,
  wizzardState,
  allActions,
  match,
  teams,
  competition,
  allWizzardCommands,
}) => {
  let newAction;
  const inputObject = allWizzardCommands.find(
    (w) => w.wizzardCommand === wizzardCommand
  );
  if (!inputObject) return null;

  if (inputObject.decorate) {
    newAction = inputObject.decorate.decorateAction({
      action: { ...wizzardState[wizzardState.length - 1] },
      actions: allActions,
      match,
      teams,
      value: inputObject.value,
      competition,
    });
    newAction.actionType = newAction.actionType
      ? newAction.actionType
      : inputObject.targetInputs;
    newAction.realTimeCreatedAt = newAction.realTimeCreatedAt
      ? newAction.realTimeCreatedAt
      : Date.now();
    const newDataInputs = allWizzardCommands.filter(
      (d) =>
        d.actionType === newAction.actionType ||
        (["freePass", "penaltyShot"].includes(newAction.actionType) &&
          d.actionType === "shot")
    );
    if (!newDataInputs.length) {
      newAction.saveAction = true;
    }
    if (!newAction.saveAction || newDataInputs.length) {
      newAction.currentInputIndex = newDataInputs[0].inputIndex;
      newAction.currentInputType = newDataInputs[0].input;
    }
  }
  return newAction;
};

export const getDispatchDataFromWizzardCommand = ({
  wizzardCommand,
  wizzardState,
  allActions,
  match,
  teams,
  competition,
  allWizzardCommands,
}) => {
  let dispatchData;
  const inputObject = allWizzardCommands.find(
    (w) => w.wizzardCommand === wizzardCommand
  );
  if (!inputObject) return null;

  if (inputObject.decorate) {
    const newAction = inputObject.decorate.decorateAction({
      action: { ...wizzardState[wizzardState.length - 1] },
      actions: allActions,
      match,
      teams,
      value: inputObject.value,
      competition,
    });
    newAction.actionType = newAction.actionType
      ? newAction.actionType
      : inputObject.targetInputs;
    newAction.realTimeCreatedAt = newAction.realTimeCreatedAt
      ? newAction.realTimeCreatedAt
      : Date.now();
    const newDataInputs = allWizzardCommands.filter(
      (d) =>
        d.actionType === newAction.actionType ||
        (["freePass", "penaltyShot"].includes(newAction.actionType) &&
          d.actionType === "shot")
    );
    if (!newDataInputs.length) {
      newAction.saveAction = true;
    }
    if (!newAction.saveAction || newDataInputs.length) {
      newAction.currentInputIndex = newDataInputs[0].inputIndex;
      newAction.currentInputType = newDataInputs[0].input;
    }
    dispatchData = {
      type: ADD_NEW_ACTION_TO_WIZZARD,
      payload: {
        newAction,
      },
    };
  }
  return dispatchData;
};

export const getLivePeriodStartTeamId = ({
  matchPeriod,
  match,
  actions,
  action,
}) => {
  if (action.clockStatus === "goldenGoalPending") {
    return match.homeTeamId;
  }
  const goldenGoalSetUp = actions.find((a) => a.goldenGoal);
  if (goldenGoalSetUp) {
    switch (action.matchPeriod) {
      case 5:
        return goldenGoalSetUp.goldenGoalStartTeamId;
      case 6:
        return match.homeTeamId === goldenGoalSetUp.goldenGoalStartTeamId
          ? match.awayTeamId
          : match.homeTeamId;
      default:
    }
  } else {
    switch (matchPeriod) {
      case 1:
      case 2:
        return match.startTeamId;
      case 3:
      case 4:
        return match.homeTeamId === match.startTeamId
          ? match.awayTeamId
          : match.homeTeamId;
      default:
    }
  }
};

export const getDispatchDataFromOption = ({
  option,
  wizzardState,
  allActions,
  match,
  teams,
  players,
  competition,
  allWizzardCommands,
}) => {
  let dispatchData;
  if (!option) return null;

  if (option.decorate) {
    const newAction = option.decorate.decorateAction({
      action: { ...wizzardState[wizzardState.length - 1] },
      actions: allActions,
      match,
      teams,
      players,
      player: option.player,
      value: option.value,
      team: teams.find((t) => t.teamId === option.teamId),
      competition,
    });
    const nextDataInput = allWizzardCommands.find((d) => {
      return (
        d.actionType === newAction.actionType &&
        d.inputIndex > newAction.currentInputIndex &&
        (!d.check ||
          d.check.showInput({
            action: newAction,
            match,
            actions: allActions,
          }))
      );
    });
    if (!nextDataInput) {
      newAction.saveAction = true;
    }
    if (!newAction.saveAction || nextDataInput) {
      newAction.currentInputIndex = nextDataInput.inputIndex;
      newAction.currentInputType = nextDataInput.input;
    }
    dispatchData = {
      type: ADD_NEW_ACTION_TO_WIZZARD,
      payload: {
        newAction,
      },
    };
  }
  return dispatchData;
};
