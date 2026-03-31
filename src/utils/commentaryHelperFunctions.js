import {
  SET_BASE_TEAMS,
  UPDATE_TEAM_AND_SAVE,
  UPDATE_TEAM,
} from '../hooks/teamsTypes';
import { SAVE_TEAM } from '../hooks/commentary/commentaryDataTypes';

import { getMatchFromWorldKorfballApi } from '../api/wkApiFunctions';

import { AUTO_UPDATE_INTERVALS } from '../data/commentaryConstants';

const getAttackPlayerIds = ({ currentDivisions, action }) => {
  return [
    ...currentDivisions.reduce((acc, val) => {
      if (action.phase === 0) {
        acc.push(...val.firstAttack.split(',').map((p) => parseInt(p)));
      } else {
        acc.push(...val.firstDefence.split(',').map((p) => parseInt(p)));
      }

      return acc;
    }, []),
  ];
};

const getDefencePlayerIds = ({ currentDivisions, action }) => {
  return [
    ...currentDivisions.reduce((acc, val) => {
      if (action.phase === 0) {
        acc.push(...val.firstDefence.split(',').map((p) => parseInt(p)));
      } else {
        acc.push(...val.firstAttack.split(',').map((p) => parseInt(p)));
      }

      return acc;
    }, []),
  ];
};

const addDivisionPlayerIdsToActions = ({ actions, players, match }) => {
  const { homeTeamId, awayTeamId } = match;
  let divisions = [homeTeamId, awayTeamId].map((teamId) => {
    return {
      teamId,
      firstAttack: players
        .filter((p) => p.teamId === teamId && p.position === 'A')
        .map((p) => p.playerId)
        .join(','),
      firstDefence: players
        .filter((p) => p.teamId === teamId && p.position === 'D')
        .map((p) => p.playerId)
        .join(','),
    };
  });
  let currentDivisions = divisions;
  let lastActionMatchTime = 0;
  actions.map((action) => {
    action.matchTime = action.time * 60 + action.second;
    action.actionDuration =
      action.matchTime - lastActionMatchTime
        ? action.matchTime - lastActionMatchTime
        : 1;
    if (action.divisions?.length) {
      currentDivisions = action.divisions;
    } else {
      action.divisions = currentDivisions;
    }
    action.attackPlayerIds = getAttackPlayerIds({ currentDivisions, action });
    action.defencePlayerIds = getDefencePlayerIds({ currentDivisions, action });
    if (action.matchTime > lastActionMatchTime) {
      lastActionMatchTime = action.matchTime;
    }
    if (action.type === 'substitution') {
      if (
        currentDivisions[0].firstAttack
          .split(',')
          .map((d) => parseInt(d))
          .includes(action.playerOutId) ||
        currentDivisions[1].firstAttack
          .split(',')
          .map((d) => parseInt(d))
          .includes(action.playerOutId)
      ) {
        action.subIntoDivision = 'A';
      } else {
        action.subIntoDivision = 'D';
      }

      action.divisions = JSON.parse(
        JSON.stringify([
          ...currentDivisions.map((division) => {
            if (
              division.firstAttack
                .split(',')
                .map((d) => parseInt(d))
                .includes(action.playerOutId)
            ) {
              division.firstAttack =
                `${division.firstAttack},${action.playerInId}`
                  .split(',')
                  .map((d) => parseInt(d))
                  .filter((d) => d !== action.playerOutId)
                  .join(',');
            }
            if (
              division.firstDefence
                .split(',')
                .map((d) => parseInt(d))
                .includes(action.playerOutId)
            ) {
              division.firstDefence =
                `${division.firstDefence},${action.playerInId}`
                  .split(',')
                  .map((d) => parseInt(d))
                  .filter((d) => d !== action.playerOutId)
                  .join(',');
            }
            return division;
          }),
        ]),
      );
      currentDivisions = action.divisions;
      action.attackPlayerIds = getAttackPlayerIds({ currentDivisions, action });
      action.defencePlayerIds = getDefencePlayerIds({
        currentDivisions,
        action,
      });
      return action;
    }
  });

  return actions;
};

const getLocalDate = (date) => {
  const utcDateString = date;
  const utcDate = new Date(utcDateString);
  const localDate = new Date(
    utcDate.getTime() + utcDate.getTimezoneOffset() * 60 * 1000,
  );
  return localDate;
};

export const dayOfYear = (d) => {
  const date = getLocalDate(d);
  return Math.floor(
    (date - new Date(date.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24,
  );
};

export const compareDates = (a, b) => {
  const dateA = new Date(a.date);
  const dateB = new Date(b.date);
  if (dateA > dateB) return 1;
  if (dateA < dateB) return -1;
  return 0;
};

export const compareStartDates = (a, b) => {
  const dateA = new Date(a.startDate);
  const dateB = new Date(b.startDate);
  if (dateA > dateB) return -1;
  if (dateA < dateB) return 1;
  return 0;
};

const parseActionsFromDetails = ({
  details,
  competitionId,
  matchId,
  matchPlayers,
}) => {
  const actions = [];

  // eslint-disable-next-line no-unused-vars
  Object.entries(details).forEach(([_, value]) => {
    actions.push(...value);
  });
  let totalScore = 0;
  let index = 0;
  for (const action of actions) {
    action.wkActionIndex = index;
    if (action.type === 'score') {
      totalScore++;
    }
    action.totalScore = totalScore;
    action.competitionId = competitionId;
    action.matchId = matchId;
    action.leagueId = 'wk';
    if (action.team_id) {
      action.teamId = action.team_id;
    }
    action.matchTimeSeconds = action.time * 60 + action.second;
    action.addToMatchTime =
      action.wkActionIndex === 0
        ? action.matchTimeSeconds
        : action.matchTimeSeconds -
          actions[action.wkActionIndex - 1].matchTimeSeconds;
    if (action.player_in) {
      action.player_in = action.player_in.trim();
    }

    if (action.player_out) {
      action.player_out = action.player_out.trim();
    }
    if (action.player_name) {
      action.player_name = action.player_name.trim();
    }
    if (action.player_id) {
      const matchPlayer = matchPlayers.find(
        (p) => p.player_id === action.player_id,
      );
      action.playerId = matchPlayer ? matchPlayer.playerId : action.player_id;
    }
    if (action.type === 'substitution') {
      const playerIn = matchPlayers.find(
        (p) => p.player_name === action.player_in,
      );
      if (playerIn) {
        action.playerInId = playerIn.playerId;
        action.substitutionTeamId = playerIn.team_id;
      }
      const playerOut = matchPlayers.find(
        (p) => p.player_name === action.player_out,
      );
      if (playerOut) {
        action.playerOutId = playerOut.playerId;
        action.substitutionTeamId = playerIn.team_id;
      }
    }

    if (index === actions.length - 1) {
      action.lastAction = true;
    }
    index++;
  }
  return actions;
};

export const getActionsFromWorldKorfball = ({
  setCommentaryStatus,
  runGetActionsFromWorldKorfball,
  timeDataReceived,
  setActions,
  setMatch,
  match,
  players,
  teams,
  setPlayers,
}) => {
  setCommentaryStatus({ timeDataReceived, status: 'updating' });
  runGetActionsFromWorldKorfball(
    getMatchFromWorldKorfballApi({
      matchId: match.matchId,
    }),
  ).then((result) => {
    if (result.error) {
      setCommentaryStatus({
        timeDataReceived,
        status: 'bad',
      });
    } else {
      const updatedData = updateData({
        actions: parseActionsFromDetails({
          details: result.details,
          info: result.info,
          matchPlayers: players.map((player) => {
            const homeOrAway =
              player.teamId === match.home_team_id ? 'home' : 'away';
            const startPosition =
              player.position === 'R' ? 'Sub' : player.position;
            player.divisionLabel = `${homeOrAway}${startPosition}`;
            return player;
          }),
          competitionId: match.competitionId,
          matchId: match.matchId,
        }),
        match,
        players,
        teams,
      });
      if (!match) {
        setMatch(result.info);
      } else {
        setMatch((previousMatch) => {
          return { ...previousMatch, finished: result.info.finished };
        });
      }
      setActions(updatedData.actions);
      setPlayers(updatedData.players);
      setCommentaryStatus({
        timeDataReceived: Date.now(),
        status: updatedData.actions.length ? 'good' : 'empty',
      });
    }
  });
};

export const handleGetLiveApiData = async ({
  matchId,
  getWkApiMatch,
  dispatchTeams,
  setPlayers,
  setActions,
  setMatch,
  setCommentaryStatus,
  handleSetAutoUpdateInterval,
  timeDataReceived,
  autoUpdateInterval,
  setErrorMessage,
  checkForTaggedMatch,
}) => {
  getWkApiMatch({ matchId }).then((response) => {
    if (response?.error) {
      console.error(response.error);
      setErrorMessage(`Data could not be loaded: ${response.error}`);
      return null;
    }

    if (
      response.matchPlayers?.length &&
      autoUpdateInterval !== AUTO_UPDATE_INTERVALS[0]
    ) {
      handleSetAutoUpdateInterval(AUTO_UPDATE_INTERVALS[0]);
    }

    setCommentaryStatus({
      timeDataReceived: Date.now(),
      status: response.actions.length ? 'good' : 'empty',
    });

    const updatedData = updateData({
      actions: response.actions,
      match: response.match,
      players: response.matchPlayers,
      teams: response.teams,
      timeDataReceived,
    });

    dispatchTeams({
      type: SET_BASE_TEAMS,
      payload: { value: updatedData.teams },
    });

    setPlayers(updatedData.players);
    setActions(updatedData.actions);
    setMatch(updatedData.match);
    if (handleSetAutoUpdateInterval && updatedData.match.finished) {
      handleSetAutoUpdateInterval(null);
    }
    checkForTaggedMatch({ wkMatchId: matchId });
  });
};

const getPhaseFromActions = (actions) => {
  const goals = actions.reduce((acc, val) => {
    return val.goal ? acc + 1 : acc;
  }, 0);
  const phase = Number.parseInt((goals % 4) - (goals % 4) / 2);

  return phase;
};

export const sortPlayers = ({ players, sortObject }) => {
  const { first, firstDirection, second, secondDirection } = sortObject;
  return players
    .sort((a, b) => {
      return secondDirection === 'up'
        ? a[second] < b[second]
          ? -1
          : 1
        : a[second] < b[second]
        ? 1
        : -1;
    })
    .sort((a, b) => {
      return firstDirection === 'up'
        ? a[first] < b[first]
          ? -1
          : 1
        : a[first] < b[first]
        ? 1
        : -1;
    });
};

export const saveTeamToCommentaryData = ({
  team,
  dispatchTeams,
  dispatchCommentaryData,
  saveToServer = false,
}) => {
  dispatchTeams({
    type: saveToServer ? UPDATE_TEAM_AND_SAVE : UPDATE_TEAM,
    payload: team,
  });
  dispatchCommentaryData({ type: SAVE_TEAM, payload: team });
};

export const getPlayerMatchTime = ({ player, actions }) => {
  const startTimes = ['A', 'D'].includes(player.position) ? [0] : [];
  const endTimes = [];
  const subActions = actions.filter(
    (a) =>
      a.playerInId === player.playerId || a.playerOutId === player.playerId,
  );

  for (const subAction of subActions) {
    if (subAction.playerInId === player.playerId) {
      startTimes.push(subAction.time * 60 + subAction.second);
    } else {
      if (subAction.playerOutId === player.playerId) {
        endTimes.push(subAction.time * 60 + subAction.second);
      }
    }
  }
  const lastAction = actions.length ? actions[actions.length - 1] : null;

  if (!lastAction) return null;
  if (startTimes.length > endTimes.length) {
    endTimes.push(lastAction.time * 60 + lastAction.second);
  }
  let timeOnPitch = 0;
  startTimes.forEach((startTime, index) => {
    timeOnPitch += endTimes[index] ? endTimes[index] - startTime : 0;
  });

  return timeOnPitch;
};

export const sortByTrueField = (array, fieldName) => {
  array.sort((a, b) => {
    if (a[fieldName] === b[fieldName]) {
      return 0;
    } else if (a[fieldName] === true) {
      return -1;
    } else {
      return 1;
    }
  });
  return array;
};

export const getLeftAndRightDivisionObjects = ({
  teams,
  match,
  attackTeamId,
}) => {
  const leftSideDivisionObjects = [];
  const rightSideDivisionObjects = [];
  teams.forEach((team, index) => {
    const homeVsAway = team.teamId === match.homeTeamId ? 'home' : 'away';
    const divisionRoles =
      team.teamId === attackTeamId
        ? ['attack', 'defence', 'sub']
        : ['defence', 'attack', 'sub'];
    const divisionLabels =
      team.teamId === attackTeamId
        ? ['Attack', 'Defence', 'Subs']
        : ['Defence', 'Attack', 'Subs'];

    const isLeftSide = index === 0;
    if (isLeftSide) {
      leftSideDivisionObjects.push({
        divisionLabel: `${homeVsAway}${
          team.teamId === attackTeamId
            ? match.phase === 0
              ? 'A'
              : 'D'
            : match.phase === 0
            ? 'D'
            : 'A'
        }`,
        divisionRole: divisionRoles[0],
        label: divisionLabels[0],
        isAttackTeam: team.teamId === attackTeamId,
      });
      leftSideDivisionObjects.push({
        divisionLabel: `${homeVsAway}${
          team.teamId === attackTeamId
            ? match.phase === 0
              ? 'D'
              : 'A'
            : match.phase === 0
            ? 'A'
            : 'D'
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
              ? 'A'
              : 'D'
            : match.phase === 0
            ? 'D'
            : 'A'
        }`,
        divisionRole: divisionRoles[0],
        label: divisionLabels[0],
        isAttackTeam: team.teamId === attackTeamId,
      });
      rightSideDivisionObjects.push({
        divisionLabel: `${homeVsAway}${
          team.teamId === attackTeamId
            ? match.phase === 0
              ? 'D'
              : 'A'
            : match.phase === 0
            ? 'A'
            : 'D'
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

export const getDivisionData = ({
  divisionObject,
  scoreActions,
  match,
  attackTeamId,
}) => {
  const divisionData = {
    label: divisionObject.label,
    divisionLabel: divisionObject.divisionLabel,
    divisionRole: divisionObject.divisionRole,
    isMiddleDivision: divisionObject.divisionIndex === 1,
  };
  if (divisionData.divisionRole !== 'Sub') {
    const opponentHomeVsAway =
      divisionObject.divisionLabel.substring(0, 4) === 'home' ? 'away' : 'home';
    const opponentLabel = divisionData.divisionRole === 'A' ? 'D' : 'A';
    const opponentDivisionLabel = `${opponentHomeVsAway}${opponentLabel}`;
    divisionData.divisionGoals = scoreActions.reduce((acc, val) => {
      return val.goal && val.scoreDivision === divisionObject.divisionLabel
        ? acc + 1
        : acc;
    }, 0);
    divisionData.divisionGoalsConceded = scoreActions.reduce((acc, val) => {
      return val.goal && val.scoreDivision === opponentDivisionLabel
        ? acc + 1
        : acc;
    }, 0);
  }
  divisionData.teamId =
    divisionObject.divisionLabel.substring(0, 4) === 'home'
      ? match.homeTeamId
      : match.awayTeamId;
  divisionData.isAttackTeam = divisionData.teamId === attackTeamId;
  divisionData.isLeftSideTeam = divisionObject.isLeftSideTeam;
  divisionData.isAttackDivision =
    divisionData.teamId === attackTeamId &&
    divisionData.divisionRole === 'attack';
  return divisionData;
};

export const getStatsFromMatchesStats = ({ matchesStats }) => {
  const competitionIds = matchesStats.reduce((acc, val) => {
    return !acc.includes(val.competitionId) && val.timeOnPitch
      ? [...acc, val.competitionId]
      : acc;
  }, []);
  const goals = matchesStats.reduce((acc, val) => {
    return val.goals ? acc + val.goals : acc;
  }, 0);
  const numberOfMatches = matchesStats.reduce((acc, val) => {
    return val.timeOnPitch ? acc + 1 : acc;
  }, 0);
  const started = matchesStats.reduce((acc, val) => {
    return val.started ? acc + 1 : acc;
  }, 0);
  const subbedIn = matchesStats.reduce((acc, val) => {
    return val.subbedIn ? acc + 1 : acc;
  }, 0);
  const subbedOut = matchesStats.reduce((acc, val) => {
    return val.subbedOut ? acc + 1 : acc;
  }, 0);
  const timeOnPitch = matchesStats.reduce((acc, val) => {
    return val.timeOnPitch ? acc + val.timeOnPitch : acc;
  }, 0);
  return {
    competitionIds,
    goals,
    started,
    subbedIn,
    subbedOut,
    timeOnPitch,
    numberOfMatches,
  };
};

export const processKeyDownCommentaryMatch = ({
  keyEvent,
  setSideDrawerOpen,
  sideDrawerOpen,
  setActivePlayer,
  setShowFullScreen,
  setShowInputControls,
  handleToggleAttackTeam,
  handleToggleShowFullScreen,
  setFeaturedPlayer,
  setFeaturedTeam,
  handleTabTopLevelTabId,
  handleRefreshFromWorldKorfball,
}) => {
  if (keyEvent.ctrlKey || keyEvent.metaKey) return;
  switch (keyEvent.code) {
    case 'Escape':
      setSideDrawerOpen(false);
      setActivePlayer(null);
      setShowFullScreen(false);
      setShowInputControls(false);
      setFeaturedPlayer(null);
      setFeaturedTeam(null);
      break;
    case 'ArrowLeft':
      setFeaturedPlayer(null);
      setFeaturedTeam(null);
      setActivePlayer(null);
      handleTabTopLevelTabId('left');
      break;
    case 'ArrowRight':
      setFeaturedPlayer(null);
      setFeaturedTeam(null);
      setActivePlayer(null);
      handleTabTopLevelTabId('right');
      break;
    case 'KeyR':
      handleRefreshFromWorldKorfball();
      break;
    case 'Space':
      handleToggleAttackTeam();
      break;
    case 'KeyF':
      handleToggleShowFullScreen();
      break;
    case 'KeyM':
      setSideDrawerOpen(!sideDrawerOpen);
      break;
    default:
  }
};

export const getPlayerMatchTimeFromActionsWithDivisions = ({
  playerId,
  actions,
  phase,
}) => {
  return actions.reduce((acc, val) => {
    return val.phase === phase && val.attackPlayerIds.includes(playerId)
      ? acc + val.actionDuration
      : acc;
  }, 0);
};

export const getPlayerDataFromActionsAndPhase = ({
  actions,
  phase,
  playerId,
}) => {
  const goalsInPhase = actions.reduce((acc, val) => {
    return val.type === 'score' &&
      val.playerId === playerId &&
      val.phase === phase
      ? acc + 1
      : acc;
  }, 0);

  const matchTimeInPhase = getPlayerMatchTimeFromActionsWithDivisions({
    actions,
    phase,
    playerId,
  });

  const lastAction = actions.length ? actions[actions.length - 1] : null;
  const onPitch = lastAction
    ? lastAction.phase === 0
      ? phase === 0
        ? lastAction.attackPlayerIds.includes(playerId)
        : lastAction.defencePlayerIds.includes(playerId)
      : phase === 0
      ? lastAction.defencePlayerIds.includes(playerId)
      : lastAction.attackPlayerIds.includes(playerId)
    : false;

  return { goals: goalsInPhase, matchTime: matchTimeInPhase, onPitch };
};

export const getYouTubeVideoId = (url) => {
  let videoId = '';
  const parsedUrl = url
    .replace(/(>|<)/gi, '')
    .split(/(vi\/|v=|\/v\/|youtu\.be\/|\/embed\/)/);
  if (parsedUrl[2] !== undefined) {
    videoId = parsedUrl[2].split(/[^0-9a-z_-]/i);
    videoId = videoId[0];
  } else {
    videoId = url;
  }
  return videoId;
};

export const replacePlayerNamesWithLocalStorage = ({
  localStoragePlayers,
  players,
}) => {
  return localStoragePlayers.map((localPlayer) => {
    const player = players.find((p) => p.playerId === localPlayer.playerId);
    if (player) {
      player.playerName = localPlayer.playerName;
    }
    return player;
  });
};

export const replaceTeamColoursWithLocalStorage = ({
  teams,
  localStorageTeams,
}) => {
  return teams.map((team) => {
    const localTeam = localStorageTeams.find((t) => t.teamId === team.teamId);
    if (localTeam) {
      team.colour = localTeam.colour ? localTeam.colour : team.colour;
      team.textColour = localTeam.textColour
        ? localTeam.textColour
        : team.textColour;
      team.teamName = localTeam.teamName ? localTeam.teamName : team.teamName;
    }
    return team;
  });
};

export const updateData = ({
  actions,
  match,
  players,
  teams,
  timeDataReceived,
}) => {
  let homeScore = 0;
  let awayScore = 0;
  let currentPhase;
  const periodDuration = match.matchDuration / match.matchPeriods;
  // does this replicate
  actions.map((action, index) => {
    action.error = '';
    action.wkActionIndex = index;
    if (timeDataReceived) {
      action.timeDataReceived = timeDataReceived;
    }
    action.actionId = index;
    if (match && action.type === 'score') {
      currentPhase = Number.parseInt(
        ((homeScore + awayScore) % 4) - ((homeScore + awayScore) % 4) / 2,
      );
      action.goal = 1;
      if (action.team_id === match.homeTeamId) {
        homeScore++;
        action.scoreTeam = 'home';
        action.scoreDivision = currentPhase === 0 ? 'homeA' : 'homeD';
      } else if (match && action.team_id === match.awayTeamId) {
        awayScore++;
        action.scoreTeam = 'away';
        action.scoreDivision = currentPhase === 0 ? 'awayA' : 'awayD';
      }
    } else {
      action.goal = 0;
    }
    if (action.team_id) {
      action.teamId = action.team_id;
    }
    if (action.player_id && !action.playerId) {
      action.playerId = action.player_id;
    }
    if (action.goal) {
      const scoringPlayer = players.find((p) => p.playerId === action.playerId);
      if (!['A', 'D'].includes(scoringPlayer.divisionLabel.charAt(4))) {
        action.error = `Goal scored by ${scoringPlayer.playerName}, currently not on pitch`;
      }
    }
    if (!action.player_id && action.player_name) {
      const fixPlayer = players.find(
        (p) => p.player_name === action.player_name,
      );
      action.playerId = fixPlayer.playerId;
    }
    action.homeScore = homeScore;
    action.awayScore = awayScore;
    action.matchTime = action.time * 60 + action.second;
    action.addToMatchTime =
      action.wkActionIndex === 0
        ? action.matchTimeSeconds
        : action.matchTimeSeconds -
          actions[action.wkActionIndex - 1].matchTimeSeconds;

    action.timeReceived = Date.now();
    const scoreBeforeThisAction = homeScore + awayScore - action.goal;
    action.phase = Number.parseInt(
      (scoreBeforeThisAction % 4) - (scoreBeforeThisAction % 4) / 2,
    );

    action.matchPeriod = action.matchPeriod
      ? action.matchPeriod
      : Math.floor((action.matchTimeSeconds - 1) / periodDuration) + 1;
    action.matchTimeInPeriod = actions
      .filter(
        (a) =>
          a.wkActionIndex <= action.wkActionIndex &&
          a.matchPeriod === action.matchPeriod,
      )
      .reduce((acc, val) => val.addToMatchTime + acc, 0);
    action.periodDuration = periodDuration;

    if (action.type === 'substitution') {
      const playerOut = players.find(
        (player) => player.playerId === action.playerOutId,
      );
      const playerOutDivisionLabel = playerOut.divisionLabel;
      const playerIn = players.find(
        (player) => player.playerId === action.playerInId,
      );
      if (!['S'].includes(playerIn.divisionLabel.charAt(4))) {
        action.error = `Incoming substitute ${playerIn.shirtInteger} ${playerIn.playerName} ${playerIn.divisionLabel} is already on the pitch`;
      }
      if (!['A', 'D'].includes(playerOut.divisionLabel.charAt(4))) {
        action.error =
          action.error +
          ` Outgoing substitute ${playerOut.shirtInteger} ${playerOut.playerName} ${playerOut.divisionLabel} is currently not on pitch`;
      }
      playerIn.divisionLabel = playerOutDivisionLabel;
      playerOut.divisionLabel = `${playerOutDivisionLabel.substring(0, 4)}Sub`;
    }

    return action;
  });

  teams[0].score = actions.reduce((acc, val) => {
    return val.teamId === teams[0].teamId && val.goal ? acc + 1 : acc;
  }, 0);
  teams[1].score = actions.reduce((acc, val) => {
    return val.teamId === teams[1].teamId && val.goal ? acc + 1 : acc;
  }, 0);

  const phase = getPhaseFromActions(actions);

  players.map((player) => {
    player.goals = actions.reduce((acc, val) => {
      return val.goal && val.playerId === player.playerId ? acc + 1 : acc;
    }, 0);
    player.currentTimeOnPitch = getPlayerMatchTime({ player, actions });
    return player;
  });

  players.sort((a, b) => {
    if (a.playerGender === b.playerGender) {
      return a.shirtInteger < b.shirtInteger ? -1 : 1;
    } else {
      return a.playerGender < b.playerGender ? -1 : 1;
    }
  });

  if (match) {
    match.homeScore = homeScore;
    match.awayScore = awayScore;
    match.phase = phase;
    match.competitionName = match.competition_name;
  }

  return {
    actions: addDivisionPlayerIdsToActions({
      actions,
      players,
      match,
    }),
    match,
    players,
    teams: teams[0].teamId === match.homeTeamId ? teams : teams.reverse(),
  };
};

export const getMatchStatus = ({ match }) => {
  if (!match.start) return 'notStarted';
  if (
    match.finished &&
    match.numberOfActions > 0 &&
    match.numberOfPlayers > 15 &&
    match.endMatchProcessedWkData
  ) {
    return 'complete';
  } else {
    return 'needsUpdating';
  }
};
