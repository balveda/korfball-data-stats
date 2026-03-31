import { SET_BASE_TEAMS } from "../hooks/teamsTypes";
import { nanoid } from "nanoid";

import {
  CREATE_MATCH,
  SAVE_ALL_PLAYERS,
  SAVE_MANUAL_GOAL,
  ADD_TEAM_GOAL,
} from "../hooks/commentary/commentaryDataTypes";

export const handleGetManualCommentaryMatch = async ({
  matchId,
  getManualCommentaryMatch,
  dispatchTeams,
  setPlayers,
  setMatch,
  setShowInputControls,
  dispatchCommentaryData,
  setAttackTeamId,
  sortPlayers,
  currentPlayersSortObject,
}) => {
  getManualCommentaryMatch({ matchId }).then((response) => {
    dispatchTeams({
      type: SET_BASE_TEAMS,
      payload: { value: response.teams },
    });
    setPlayers(
      sortPlayers({
        players: response.players,
        sortObject: currentPlayersSortObject,
      })
    );
    dispatchCommentaryData({
      type: CREATE_MATCH,
      payload: { matchId, teams: response.teams },
    });
    setMatch({ ...response.match });
    setAttackTeamId(response.match.homeTeamId);
    dispatchCommentaryData({
      type: SAVE_ALL_PLAYERS,
      payload: {
        matchId,
        players: sortPlayers({
          players: response.players,
          sortObject: currentPlayersSortObject,
        }),
      },
    });
    let validPlayers = true;
    ["homeA", "homeD", "awayA", "awayD"].forEach((divisionLabel) => {
      const divisionPlayers = response.players.reduce((acc, val) => {
        return val.divisionLabel === divisionLabel ? acc + 1 : acc;
      }, 0);
      if (divisionPlayers !== 4) {
        validPlayers = false;
      }
    });
    if (!validPlayers) {
      setShowInputControls(true);
    }
  });
};

export const saveManualGoalToCommentaryData = ({
  player,
  dispatchCommentaryData,
  matchId,
}) => {
  dispatchCommentaryData({
    type: SAVE_MANUAL_GOAL,
    payload: {
      goalAction: {
        playerId: player.playerId,
        actionId: nanoid(),
        goal: 1,
        teamId: player.teamId,
        scoreDivision: player.divisionLabel,
        matchId,
        actionType: "goal",
      },
    },
  });
};

export const processKeyDownManualCommentaryMatch = ({
  keyEvent,
  setSideDrawerOpen,
  sideDrawerOpen,
  setPendingSub,
  setActivePlayer,
  setShowFullScreen,
  setSelectedSlot,
  setShowInputControls,
  processTeamGoalUpDown,
  attackTeamId,
  matchId,
  handleToggleAttackTeam,
  handleToggleShowFullScreen,
  processSubFromAttackSelectSlot,
  pendingSub,
  processPendingSubSelectSlot,
  selectedSlot,
  numberOfSelectSlots,
}) => {
  if (keyEvent.ctrlKey || keyEvent.metaKey) return;
  switch (keyEvent.code) {
    case "Escape":
      setSideDrawerOpen(false);
      setPendingSub(null);
      setActivePlayer(null);
      setShowFullScreen(false);
      setSelectedSlot(null);
      setShowInputControls(false);
      break;
    case "KeyG":
      processTeamGoalUpDown({
        teamId: attackTeamId,
        actionType: ADD_TEAM_GOAL,
        actionId: nanoid(),
        matchId,
      });
      break;
    case "Space":
      handleToggleAttackTeam();
      break;
    case "KeyF":
      handleToggleShowFullScreen();
      break;
    case "KeyM":
      setSideDrawerOpen(!sideDrawerOpen);
      break;

    case "KeyJ":
      setSelectedSlot(1);
      break;
    case "KeyK":
      setSelectedSlot(2);
      break;
    case "KeyL":
      setSelectedSlot(3);
      break;
    case "Semicolon":
      setSelectedSlot(4);
      break;
    case "KeyO":
      if (selectedSlot) {
        processSubFromAttackSelectSlot(selectedSlot);
      }
      break;
    case "Enter":
      if (pendingSub) {
        processPendingSubSelectSlot(selectedSlot);
        // } else if (true) {
        //   processSubListSelectSlot(selectedSlot);
      } else {
        processSubFromAttackSelectSlot(selectedSlot);
      }
      break;
    case "ArrowUp":
      setSelectedSlot(
        selectedSlot
          ? selectedSlot === 1
            ? numberOfSelectSlots
            : selectedSlot - 1
          : numberOfSelectSlots
      );
      break;
    case "ArrowDown":
      setSelectedSlot(
        selectedSlot
          ? selectedSlot === numberOfSelectSlots
            ? 1
            : selectedSlot + 1
          : 1
      );
      break;
    default:
  }
};

export const getManualLeftAndRightDivisionObjects = ({
  teams,
  match,
  attackTeamId,
}) => {
  const leftSideDivisionObjects = [];
  const rightSideDivisionObjects = [];
  teams.forEach((team, index) => {
    const homeVsAway = team.teamId === match.homeTeamId ? "home" : "away";
    const divisionRoles =
      team.teamId === attackTeamId
        ? ["attack", "defence", "sub"]
        : ["defence", "attack", "sub"];
    const divisionLabels =
      team.teamId === attackTeamId
        ? ["Attack", "Defence", "Subs"]
        : ["Defence", "Attack", "Subs"];

    const isLeftSide = index === 0;
    if (isLeftSide) {
      leftSideDivisionObjects.push({
        divisionLabel: `${homeVsAway}${
          team.teamId === attackTeamId
            ? match.phase === 0
              ? "A"
              : "D"
            : match.phase === 0
            ? "D"
            : "A"
        }`,
        divisionRole: divisionRoles[0],
        label: divisionLabels[0],
        isAttackTeam: team.teamId === attackTeamId,
      });
      leftSideDivisionObjects.push({
        divisionLabel: `${homeVsAway}${
          team.teamId === attackTeamId
            ? match.phase === 0
              ? "D"
              : "A"
            : match.phase === 0
            ? "A"
            : "D"
        }`,
        divisionRole: divisionRoles[1],
        label: divisionLabels[1],

        isAttackTeam: team.teamId === attackTeamId,
      });
      leftSideDivisionObjects.push({
        divisionLabel: `${homeVsAway}Sub`,
        divisionRole: divisionRoles[2],
        label: divisionLabels[2],
        isAttackTeam: team.teamId === attackTeamId,
      });
    } else {
      rightSideDivisionObjects.push({
        divisionLabel: `${homeVsAway}${
          team.teamId === attackTeamId
            ? match.phase === 0
              ? "A"
              : "D"
            : match.phase === 0
            ? "D"
            : "A"
        }`,
        divisionRole: divisionRoles[0],
        label: divisionLabels[0],
        isAttackTeam: team.teamId === attackTeamId,
      });
      rightSideDivisionObjects.push({
        divisionLabel: `${homeVsAway}${
          team.teamId === attackTeamId
            ? match.phase === 0
              ? "D"
              : "A"
            : match.phase === 0
            ? "A"
            : "D"
        }`,
        divisionRole: divisionRoles[1],
        label: divisionLabels[1],
        isAttackTeam: team.teamId === attackTeamId,
      });
      rightSideDivisionObjects.push({
        divisionLabel: `${homeVsAway}Sub`,
        divisionRole: divisionRoles[2],
        label: divisionLabels[2],
        isAttackTeam: team.teamId === attackTeamId,
      });
    }
  });
  return { leftSideDivisionObjects, rightSideDivisionObjects };
};

export const getNumberOfSlots = ({
  teams,
  attackTeamId,
  match,
  players,
  pendingSub,
}) => {
  const attackTeamHomeVsAway = teams.length
    ? teams[0].teamId === attackTeamId
      ? "home"
      : "away"
    : "";

  const attackDivisionLabel = `${attackTeamHomeVsAway}${
    match ? (match.phase === 0 ? "A" : "D") : ""
  }`;

  const attackPlayers = players.filter(
    (p) => p.divisionLabel === attackDivisionLabel
  );

  if (pendingSub) {
    return pendingSub.playerOutId
      ? players.reduce((acc, val) => {
          return val.divisionLabel ===
            `${players
              .find((p) => p.playerId === pendingSub.playerOutId)
              .divisionLabel.substring(0, 4)}Sub` &&
            val.playerGender ===
              players.find((p) => p.playerId === pendingSub.playerOutId)
                .playerGender
            ? acc + 1
            : acc;
        }, 0)
      : players.reduce((acc, val) => {
          return val.divisionLabel !==
            `${players
              .find((p) => p.playerId === pendingSub.playerInId)
              .divisionLabel.substring(0, 4)}Sub` &&
            val.teamId ===
              players.find((p) => p.playerId === pendingSub.playerInId)
                .teamId &&
            val.playerId !==
              players.find((p) => p.playerId === pendingSub.playerInId)
                .playerId &&
            val.playerGender ===
              players.find((p) => p.playerId === pendingSub.playerInId)
                .playerGender
            ? acc + 1
            : acc;
        }, 0);
  }
  return attackPlayers.length;
};

export const getManualDivisionData = ({
  divisionLabel,
  scoreActions,
  match,
  attackTeamId,
  isLeftSideTeam,
  players,
}) => {
  const divisionData = {};
  if (divisionData.divisionRole !== "Sub") {
    const opponentHomeVsAway =
      divisionLabel.substring(0, 4) === "home" ? "away" : "home";
    const opponentLabel = divisionData.divisionRole === "A" ? "D" : "A";
    const opponentDivisionLabel = `${opponentHomeVsAway}${opponentLabel}`;
    divisionData.divisionGoals = scoreActions.reduce((acc, val) => {
      return val.goal && val.scoreDivision === divisionLabel ? acc + 1 : acc;
    }, 0);
    divisionData.divisionGoalsConceded = scoreActions.reduce((acc, val) => {
      return val.goal && val.scoreDivision === opponentDivisionLabel
        ? acc + 1
        : acc;
    }, 0);
  }
  divisionData.teamId =
    divisionLabel.substring(0, 4) === "home"
      ? match.homeTeamId
      : match.awayTeamId;
  divisionData.isAttackTeam = divisionData.teamId === attackTeamId;
  divisionData.isLeftSideTeam = isLeftSideTeam;
  divisionData.isAttackDivision =
    divisionData.teamId === attackTeamId &&
    divisionData.divisionRole === "attack";
  divisionData.divisionPlayers = players
    .filter((p) => p.divisionLabel === divisionLabel)
    .map((p, index) => {
      p.index = index;
      return p;
    });
  divisionData.numberOfPlayers = divisionData.divisionPlayers.length;
  divisionData.malePlayersCount = divisionData.divisionPlayers.filter(
    (p) => p.playerGender === "male"
  ).length;
  divisionData.femalePlayersCount = divisionData.divisionPlayers.filter(
    (p) => p.playerGender === "female"
  ).length;
  return divisionData;
};
