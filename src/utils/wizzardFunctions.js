import { nanoid } from "nanoid";

import { getOptionLabel } from "../data/dataLabels";
import { wizzardDataInputs } from "../data/wizzardDataInputs";
import { wizzardCommands } from "../data/wizzardCommands";
import {
  PROCESS_DATA_INPUT,
  PROCESS_WIZZARD_COMMAND,
} from "./../hooks/wizzardTypes";

const isOdd = (num) => {
  return num % 2;
};

const padNumberTo2Digits = (n) => {
  const s = n.toString();
  return s.length === 1 ? "0" + s : s;
};

const convertToMinutes = (seconds) => {
  const minutes = seconds / 60;
  const padSpace = minutes > 10 ? "" : " ";
  return `${padSpace}${Math.floor(minutes).toString()}:${padNumberTo2Digits(
    Math.floor(seconds) % 60
  )}
  `;
};

export const createFirstAction = ({ match, competition }) => {
  const action = createBaseAction({ match, actions: [], competition });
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

const getPhaseFromActions = (actions) => {
  const goals = actions.reduce((acc, val) => {
    return val.goal ? acc + 1 : acc;
  }, 0);
  const phase = Number.parseInt((goals % 4) - (goals % 4) / 2);

  return phase;
};

const getDivisionLabelsForBaseAction = ({
  baseAction,
  actions,
  match,
  competition,
}) => {
  const labelsObject = {};
  labelsObject.phase = getPhaseFromActions(actions);
  const matchPeriod = actions.reduce((acc, val) => {
    return val.endOfPeriod ? acc + 1 : acc;
  }, 1);
  const numberOfChangesOfPossessionInThisAttack = [
    ...actions,
    baseAction,
  ].reduce((acc, val) => {
    if (val.attackIndex === baseAction.attackIndex && val.changeOfPossession) {
      return acc + 1;
    } else return acc;
  }, 0);
  const periodStartTeamId = getPeriodStartTeamId({
    matchPeriod,
    match,
    actions,
    action: baseAction,
    competition,
  });

  const numberOfAttacksThisPeriod = [...actions, baseAction].reduce(
    (acc, val) => {
      if (val.matchPeriod === matchPeriod) {
        return val.lastActionOfAttack ? acc + 1 : acc;
      } else {
        return acc;
      }
    },
    0
  );
  if (!isOdd(numberOfAttacksThisPeriod)) {
    labelsObject.attackTeamId = periodStartTeamId;
    labelsObject.defenceTeamId = getOppositeTeam(
      labelsObject.attackTeamId,
      match
    );
    labelsObject.attackTeam =
      match.homeTeamId === labelsObject.attackTeamId ? "home" : "away";
    if (isOdd(numberOfChangesOfPossessionInThisAttack)) {
      labelsObject.possessionTeamId = labelsObject.defenceTeamId;
    } else {
      labelsObject.possessionTeamId = labelsObject.attackTeamId;
    }
  } else {
    labelsObject.attackTeamId = getOppositeTeam(periodStartTeamId, match);
    labelsObject.defenceTeamId = getOppositeTeam(
      labelsObject.attackTeamId,
      match
    );
    labelsObject.attackTeam = labelsObject.attackTeam =
      match.homeTeamId === labelsObject.attackTeamId ? "home" : "away";
    if (isOdd(numberOfChangesOfPossessionInThisAttack)) {
      labelsObject.possessionTeamId = labelsObject.defenceTeamId;
    } else {
      labelsObject.possessionTeamId = labelsObject.attackTeamId;
    }
  }
  const goldenGoalSwitchedDivisions = actions.find(
    (a) => a.goldenGoalSwitchedDivisions
  );
  if (goldenGoalSwitchedDivisions) {
    labelsObject.phase = labelsObject.phase === 1 ? 0 : 1;
  }

  if (labelsObject.attackTeam === "home") {
    labelsObject.attackDivision = labelsObject.phase === 1 ? "homeD" : "homeA";
    labelsObject.defenceDivision = labelsObject.phase === 1 ? "awayA" : "awayD";
  } else {
    labelsObject.attackDivision = labelsObject.phase === 1 ? "awayD" : "awayA";
    labelsObject.defenceDivision = labelsObject.phase === 1 ? "homeA" : "homeD";
  }

  return labelsObject;
};

const getOppositeTeam = (teamId, match) => {
  return teamId === match.homeTeamId ? match.awayTeamId : match.homeTeamId;
};

export const getActionTimingObject = ({ newAction, actions }) => {
  const timingObject = {};
  if (actions.length && actions.length > 0) {
    const previousAction = actions[actions.length - 1];
    timingObject.actionDuration = newAction.startOfPeriod
      ? 0
      : newAction.createdAt - previousAction.createdAt;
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

export const stripActionProperties = (action) => {
  delete action.defenceDivisionPlayers;
  delete action.onPitchPlayers;
  delete action.timeOutTeamName;
  delete action.timeOutTeam;
  delete action.divisions;
  delete action.substitutionTeam;
  delete action.playerOut;
  delete action.playerIn;
  delete action.assistPlayer;
  delete action.shootingPlayer;
  action.inProgressAction = false;
  action.inProgressAttack = false;
  return action;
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

export const getScores = ({ actions }) => {
  return {
    homeScore: actions.reduce((acc, val) => {
      return val.goal && val.attackTeam === "home" ? acc + 1 : acc;
    }, 0),
    awayScore: actions.reduce((acc, val) => {
      return val.goal && val.attackTeam === "away" ? acc + 1 : acc;
    }, 0),
  };
};

export const getPayloadForWizzardStateFromSlotNumber = ({
  slotNumber,
  wizzardState,
  allActions,
  players,
  teams,
  match,
  playedSeconds,
  competition,
}) => {
  const newAction = wizzardState.length
    ? wizzardState[wizzardState.length - 1]
    : null;

  const currentInputIndex = newAction ? newAction.currentInputIndex : 0;
  const actionType = newAction ? newAction.actionType : null;
  const dataInput =
    actionType && currentInputIndex
      ? wizzardDataInputs.find(
          (d) =>
            d.actionType === actionType && d.inputIndex === currentInputIndex
        )
      : null;

  if (actionType) {
    const dataInputOptions =
      dataInput && newAction
        ? getDataInputOptions({
            dataInput,
            basePlayers: players,
            teams,
            allActions,
            action: newAction,
            match,
            competition,
          })
        : [];

    const dataInputOptionAtSlotNumber = dataInputOptions.find(
      (d) => !d.inputDisabled && d.slotNumber === slotNumber
    );

    if (slotNumber === 5 && dataInput.optional) {
      return {
        type: PROCESS_DATA_INPUT,
        payload: {
          value: {
            inputType: dataInput.inputType,
            input: dataInput.input,
            currentInputIndex: dataInput.inputIndex,
            actionType: dataInput.actionType,
            option: "none",
            competition,
          },
          playedSeconds: newAction.createdAt,
          match,
          allActions,
        },
      };
    }

    if (dataInputOptionAtSlotNumber) {
      return {
        type: PROCESS_DATA_INPUT,
        payload: {
          value: dataInputOptionAtSlotNumber,
          match,
          allActions,
          source: "source--3",
          competition,
        },
      };
    } else {
      return null;
    }
  } else {
    const wizzardOptions =
      newAction &&
      !newAction.saveAction &&
      !actionType &&
      wizzardState.length > 0
        ? wizzardCommands
            .filter((command) => {
              const show = command.check
                ? command.check.showInput({
                    action: newAction,
                    actions: allActions,
                    match,
                  })
                : true;
              return show;
            })
            .filter((c) => !c.hideInWizzard)
            .map((command, index) => {
              command.slotNumber =
                newAction.attackTeamId === newAction.possessionTeamId
                  ? index + 1
                  : newAction.clockStatus === "clockRunning"
                  ? index + 2
                  : index + 1;
              return command;
            })
        : [];
    const commandAtSlotNumber = wizzardOptions.find(
      (d) => d.slotNumber === slotNumber
    );
    if (!commandAtSlotNumber) {
      return false;
    }
    return {
      type: PROCESS_WIZZARD_COMMAND,
      payload: {
        teams,
        match,
        allActions,
        wizzardCommand: commandAtSlotNumber.wizzardCommand,
        createdAt: playedSeconds,
      },
    };
  }
};

export const getDataInputOptions = ({
  action,
  dataInput,
  teams,
  basePlayers,
  allActions,
  competition,
  match,
}) => {
  let players;
  switch (dataInput.inputType) {
    case "player":
      players = [
        ...getCurrentPlayerPositions({
          players: JSON.parse(JSON.stringify(basePlayers)),
          actions: allActions,
        }),
      ];
      return [
        ...selectPlayersFromString({
          action,
          playersSelectString: dataInput.playersSelectString,
          players,
        }).map((o) => {
          o.key = o.playerId;
          o.inputType = dataInput.inputType;
          o.input = dataInput.input;
          o.currentInputIndex = dataInput.inputIndex;
          o.actionType = dataInput.actionType;
          return o;
        }),
      ];
    case "team":
      return teams.map((o, index) => {
        o.key = o.teamId;
        o.inputType = dataInput.inputType;
        o.input = dataInput.input;
        o.currentInputIndex = dataInput.inputIndex;
        o.actionType = dataInput.actionType;
        o.slotNumber = index + 1;
        o.showDivisionRole = dataInput.showDivisionRole;
        return o;
      });
    case "string": {
      const options = dataInput.options
        ? dataInput.options
        : dataInput.filterOptions.filterOptions({
            match,
            action,
            competition,
            actions: allActions,
          });
      return options.map((option, index) => {
        return {
          key: option,
          inputType: dataInput.inputType,
          input: dataInput.input,
          iconType: dataInput.optionsIcons
            ? dataInput.optionsIcons[dataInput.options.indexOf(option)]
            : dataInput.iconType,
          currentInputIndex: dataInput.inputIndex,
          actionType: dataInput.actionType,
          optionString: getOptionLabel(option),
          option,
          slotNumber: index + 1,
          dataInput,
        };
      });
    }
    case "division": {
      const teamId = action.goldenGoalStartTeamId;
      players = getCurrentPlayerPositions({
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
          inputType: "division",
          input: dataInput.input,
          currentInputIndex: dataInput.inputIndex,
          actionType: dataInput.actionType,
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
          inputType: "division",
          input: dataInput.input,
          currentInputIndex: dataInput.inputIndex,
          actionType: dataInput.actionType,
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
      console.warn("UNKNOWN INPUT TYPE", dataInput.inputTypes);
      return [];
  }
};

export const getPeriodStartTeamId = ({
  matchPeriod,
  match,
  actions,
  action,
  competition,
}) => {
  if (action.clockStatus === "goldenGoalPending") {
    return match.homeTeamId;
  }
  const goldenGoalSetUp = actions.find((a) => a.goldenGoal);
  switch (competition.matchPeriods) {
    case 4:
      if (goldenGoalSetUp) {
        switch (action.matchPeriod) {
          case 5:
            return goldenGoalSetUp.goldenGoalStartTeamId;
          case 6:
            return match.homeTeamId === goldenGoalSetUp.goldenGoalStartTeamId
              ? match.awayTeamId
              : match.homeTeamId;
          default:
            return match.homeTeamId;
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
            return match.homeTeamId;
        }
      }
    case 2:
      switch (matchPeriod) {
        case 1:
          return match.startTeamId;
        case 2:
          return match.homeTeamId === match.startTeamId
            ? match.awayTeamId
            : match.homeTeamId;
        default:
          return match.homeTeamId;
      }
  }
};
