import {
  shotsPlaylistFilters,
  attacksPlaylistFilters,
  playersPlaylistFilters,
  metaPlaylistFilters,
  decisionsPlaylistFilters,
} from "../data/playlists";

export const getPlaylistTimeFromMarkers = ({ playlistMarkers }) => {
  return playlistMarkers.reduce((acc, val) => {
    return val.seekAt - val.seekTo + acc;
  }, 0);
};

export const createPlaylistMarkersFromObject = ({
  allActions,
  playlistObject,
  offsetBefore,
  offsetAfter,
}) => {
  const playlistMarkers = [];
  let playlistActions;
  switch (playlistObject.playlistType) {
    case "shots":
      playlistActions = getShotsPlaylistActions({
        allActions,
        playlistObject,
      });
      break;
    case "referee":
      playlistActions = getDecisionsPlaylistActions({
        allActions,
        playlistObject,
      });
      break;
    case "attacks":
      playlistActions = getAttacksPlaylistActions({
        allActions,
        playlistObject,
      });
      break;
    case "players":
      playlistActions = getPlayersPlaylistActions({
        allActions,
        playlistObject,
      });
      break;
    default:
  }
  if (playlistObject.playlistType === "attacks") {
    playlistActions.forEach((a) => {
      if (!playlistMarkers.find((m) => m.actionIndex === a.actionIndex)) {
        playlistMarkers.push({
          actionIndex: a.actionIndex,
          actionId: a.actionId,
          videoTime: a.createdAt,
          attackIndex: a.startAttackIndex ? a.startAttackIndex : a.attackIndex,
          actionDuration: a.addToMatchTime,
        });
      }
    });
    playlistMarkers.map((marker, index) => {
      marker.markerIndex = index;
      marker.seekTo = marker.videoTime;
      const endOfThisAttackMarker = [...playlistMarkers]
        .reverse()
        .find((m) => m.attackIndex === marker.attackIndex);
      marker.seekAt = endOfThisAttackMarker
        ? endOfThisAttackMarker.videoTime + offsetAfter
        : null;
      return marker;
    });
  } else {
    playlistActions.forEach((a) => {
      if (!playlistMarkers.find((m) => m.actionId === a.actionId)) {
        playlistMarkers.push({
          actionIndex: a.actionIndex,
          actionId: a.actionId,
          videoTime: a.createdAt,
          attackIndex: a.startAttackIndex ? a.startAttackIndex : a.attackIndex,
        });
      }
    });
    playlistMarkers.map((marker, index) => {
      marker.markerIndex = index;
      marker.seekTo = marker.videoTime - offsetBefore;
      marker.seekAt = marker.videoTime + offsetAfter;
      return marker;
    });
  }

  return playlistMarkers;
};

export const getPlayersPlaylistActions = ({ allActions, playlistObject }) => {
  const {
    selectedPlayerIds,
    includeStatTypes,
    includeShotTypes,
    includeShotOutcomes,
    includePossessionOutcomes,
  } = playlistObject;
  if (selectedPlayerIds && selectedPlayerIds.length === 0) return [];
  const shotsActions = includeStatTypes.includes("shots")
    ? allActions
        .filter((a) => includeShotOutcomes.includes(a.shotOutcome))
        .filter(
          (a) =>
            !selectedPlayerIds || selectedPlayerIds.includes(a.shootingPlayerId)
        )
        .filter((a) => includeShotTypes.includes(a.shotType))
        .filter((a) => includeShotOutcomes.includes(a.shotOutcome))
        .filter((a) =>
          includePossessionOutcomes.includes(a.shotPossessionFinal)
        )
    : [];

  const collectionActions = includeStatTypes.includes("collections")
    ? allActions.filter(
        (a) =>
          includeStatTypes.includes("collections") &&
          (!selectedPlayerIds || selectedPlayerIds.includes(a.collectPlayerId))
      )
    : [];

  const assistActions = includeStatTypes.includes("assists")
    ? allActions.filter(
        (a) =>
          includeStatTypes.includes("assists") &&
          (!selectedPlayerIds || selectedPlayerIds.includes(a.assistPlayerId))
      )
    : [];

  const playlistActions = [];
  [...shotsActions, ...collectionActions, ...assistActions].forEach(
    (action) => {
      if (!playlistActions.find((a) => a.actionId === action.actionId)) {
        playlistActions.push(action);
      }
    }
  );
  return playlistActions.sort((a, b) => a.actionIndex - b.actionIndex);
};

export const getShotsPlaylistActions = ({ allActions, playlistObject }) => {
  const {
    teamsFilter,
    divisionsFilter,
    includeShotTypes,
    includeShotOutcomes,
    includePossessionOutcomes,
    showFouls,
    showBlockedShots,
    showMissedPenalties,
  } = playlistObject;
  const playlistActions = allActions
    .filter((a) => teamsFilter.includes(a.attackTeam))
    .filter((a) => divisionsFilter.includes(a.attackDivision))
    .filter((a) => includeShotTypes.includes(a.shotType))
    .filter((a) => includeShotOutcomes.includes(a.shotOutcome))
    .filter((a) => includePossessionOutcomes.includes(a.shotPossessionFinal));

  if (showMissedPenalties) {
    playlistActions.push(
      ...allActions.filter((a) => a.shotType === "penalty" && !a.goal)
    );
  }

  if (showFouls) {
    const foulActions = [];
    const reverseActions = [...allActions].reverse();
    playlistActions
      .filter((shot) => ["penalty", "freePass"].includes(shot.shotType))
      .forEach((shot) => {
        const foulAction = reverseActions.find(
          (a) =>
            a.whistleType === shot.shotType && a.actionIndex < shot.actionIndex
        );
        if (foulAction) {
          foulActions.push(foulAction);
        }
      });
    playlistActions.push(...foulActions);
  }

  if (showBlockedShots) {
    playlistActions.push(
      ...allActions.filter((a) => a.shotOutcome === "blocked")
    );
  }

  return playlistActions.sort((a, b) => a.actionIndex - b.actionIndex);
};

const getBallOverAttackDivision = (action) => {
  if (!action.actionType === "ballOver") {
    return action.attackDivision;
  } else {
    switch (action.defenceDivision) {
      case "homeA":
        return "homeD";
      case "homeD":
        return "homeA";
      case "awayA":
        return "awayD";
      case "awayD":
        return "awayA";
      default:
    }
  }
};

const getBallOverAttackTeam = (action) => {
  if (!action.actionType === "ballOver") {
    return action.attackTeam;
  } else {
    switch (action.attackTeam) {
      case "home":
        return "away";
      case "away":
        return "home";
      default:
    }
  }
};

export const getAttacksPlaylistActions = ({ allActions, playlistObject }) => {
  const {
    teamsFilter,
    divisionsFilter,
    minShotsInRange,
    maxShotsInRange,
    attacksWithGoals,
  } = playlistObject;

  const filteredActions = allActions
    .filter((a) => a.clockStatus !== "matchNotStarted")
    .filter((a) => a.attackIndex > 0)
    .filter((a) =>
      teamsFilter.includes(
        a.actionType === "ballOver" ? getBallOverAttackTeam(a) : a.attackTeam
      )
    )
    .filter((a) =>
      divisionsFilter.includes(
        a.actionType === "ballOver"
          ? getBallOverAttackDivision(a)
          : a.attackDivision
      )
    );

  const allAttackIndexes = filteredActions.reduce((acc, val) => {
    if (!acc.includes(val.attackIndex)) {
      acc.push(val.attackIndex);
    }
    return acc;
  }, []);
  const finalAttackIndexes = [];

  allAttackIndexes.forEach((attackIndex) => {
    const shotsInAttack = filteredActions.reduce((acc, val) => {
      return val.attackIndex === attackIndex && val.shot ? acc + 1 : acc;
    }, 0);
    const goalsInAttack = filteredActions.reduce((acc, val) => {
      return val.attackIndex === attackIndex && val.goal ? acc + 1 : acc;
    }, 0);
    if (shotsInAttack >= minShotsInRange && shotsInAttack <= maxShotsInRange) {
      if (attacksWithGoals) {
        if (goalsInAttack) {
          finalAttackIndexes.push(attackIndex);
        }
      } else {
        finalAttackIndexes.push(attackIndex);
      }
    }
  });

  const playlistActions = filteredActions.filter((a) =>
    a.startAttackIndex
      ? finalAttackIndexes.includes(a.startAttackIndex)
      : finalAttackIndexes.includes(a.attackIndex)
  );
  return playlistActions.sort((a, b) => a.actionIndex - b.actionIndex);
};

export const getDecisionsPlaylistActions = ({ allActions, playlistObject }) => {
  const { includeWhistleTypes, showCards } = playlistObject;

  const playlistActions = allActions.filter((a) =>
    includeWhistleTypes.includes(a.whistleType)
  );

  if (showCards) {
    playlistActions.push(
      ...allActions.filter((a) => a.actionType === "giveCard")
    );
  }

  return playlistActions.sort((a, b) => a.actionIndex - b.actionIndex);
};

export const getPlaylistFilters = ({ playlistTab }) => {
  switch (playlistTab) {
    case "players":
      return {
        playlistFilters: playersPlaylistFilters,
      };
    case "attacks":
      return {
        playlistFilters: attacksPlaylistFilters,
      };
    case "referee":
      return {
        playlistFilters: decisionsPlaylistFilters,
      };
    case "highlights": {
      return {
        playlistFilters: metaPlaylistFilters,
      };
    }
    default:
      return {
        playlistFilters: shotsPlaylistFilters,
      };
  }
};

export const getMaxShots = (actions, playlistType) => {
  if (!actions || playlistType !== "attacks") return 0;
  const attackIndexes = actions.reduce((acc, val) => {
    if (!acc.includes(val.attackIndex)) {
      acc.push(val.attackIndex);
    }
    return acc;
  }, []);
  let maxShots = 0;
  attackIndexes.forEach((attackIndex) => {
    const shotsInAttack = actions.reduce((acc, val) => {
      return val.attackIndex === attackIndex && val.shot ? acc + 1 : acc;
    }, 0);
    if (shotsInAttack > maxShots) {
      maxShots = shotsInAttack;
    }
  });
  return maxShots;
};

export const getNextAndPreviousPlaylistTimesAndPlaylistActions = ({
  playlistObject,
  allActions,
  playlistState,
  videoState,
  playlistPlayingFromThisTab,
}) => {
  let playlistActions = [];
  let previousPlaylistMarker;
  let previousPlaylistSeekToTime;
  let nextPlaylistMarker;
  let nextPlaylistSeekToTime;

  const { offsetBefore } = playlistState;
  if (playlistPlayingFromThisTab) {
    switch (playlistObject.playlistType) {
      case "shots":
      case "players":
      case "referee":
        if (
          ["shots", "players", "referee"].includes(playlistObject.playlistType)
        ) {
          playlistActions = allActions.filter(
            (a) =>
              a.createdAt > videoState.playedSeconds - offsetBefore &&
              playlistState.playlistMarkers.find(
                (m) => m.actionIndex === a.actionIndex
              )
          );
        }
        previousPlaylistMarker = playlistActions[0]
          ? [...playlistState.playlistMarkers]
              .reverse()
              .find((m) => m.actionIndex < playlistActions[0].actionIndex)
          : null;
        previousPlaylistSeekToTime = previousPlaylistMarker
          ? previousPlaylistMarker.videoTime - offsetBefore
          : null;
        nextPlaylistMarker = playlistActions[0]
          ? playlistState.playlistMarkers.find(
              (m) => m.actionIndex > playlistActions[0].actionIndex
            )
          : null;
        nextPlaylistSeekToTime = nextPlaylistMarker
          ? nextPlaylistMarker.videoTime - offsetBefore
          : null;
        break;
      case "attacks":
        if (playlistObject.playlistType === "attacks") {
          const currentAttackIndex = allActions.reduce((acc, val) => {
            return !acc && val.createdAt >= videoState.playedSeconds
              ? val.startAttackIndex
                ? val.startActionIndex
                : val.attackIndex
              : acc;
          }, null);

          playlistActions = currentAttackIndex
            ? allActions.filter((a) =>
                a.startAttackIndex
                  ? a.startAttackIndex >= currentAttackIndex &&
                    playlistState.playlistMarkers.find(
                      (m) => m.actionIndex === a.actionIndex
                    )
                  : a.attackIndex >= currentAttackIndex &&
                    playlistState.playlistMarkers.find(
                      (m) => m.actionIndex === a.actionIndex
                    )
              )
            : [];

          const previousAttackIndex = playlistState.playlistMarkers.reduce(
            (acc, val) => {
              return val.attackIndex < currentAttackIndex
                ? val.attackIndex
                : acc;
            },
            null
          );

          previousPlaylistMarker = currentAttackIndex
            ? playlistState.playlistMarkers.find(
                (m) => m.attackIndex === previousAttackIndex
              )
            : null;
          previousPlaylistSeekToTime = previousPlaylistMarker
            ? previousPlaylistMarker.videoTime
            : null;
          nextPlaylistMarker = currentAttackIndex
            ? playlistState.playlistMarkers.find(
                (m) => m.attackIndex > currentAttackIndex
              )
            : null;
          nextPlaylistSeekToTime = nextPlaylistMarker
            ? nextPlaylistMarker.videoTime
            : null;
        }
        break;
      default:
    }
    return {
      previousPlaylistSeekToTime,
      nextPlaylistSeekToTime,
      playlistActions,
    };
  } else {
    switch (playlistObject.playlistType) {
      case "shots":
        if (playlistObject.playlistType === "shots") {
          playlistActions = getShotsPlaylistActions({
            playlistObject,
            allActions,
          });
        }
        break;
      case "referee":
        if (playlistObject.playlistType === "referee") {
          playlistActions = getDecisionsPlaylistActions({
            playlistObject,
            allActions,
          });
        }
        break;
      case "attacks":
        if (playlistObject.playlistType === "attacks") {
          playlistActions = getAttacksPlaylistActions({
            playlistObject,
            allActions,
          });
        }
        break;
      case "players":
        if (
          playlistObject.playlistType === "players" &&
          (!playlistObject.selectedPlayerIds ||
            playlistObject.selectedPlayerIds.length > 0)
        ) {
          playlistActions = getPlayersPlaylistActions({
            playlistObject,
            allActions,
          });
        }
        break;
      default:
    }
    return { playlistActions };
  }
};

export const getPlaylistActions = ({ actions, playlistObject }) => {
  switch (playlistObject.domain) {
    case "team":
      return getTeamPlaylistActions({ actions, playlistObject });
    case "player":
      switch (playlistObject.type) {
        case "goals":
          return actions.filter((a) => a.goal);
        case "shots":
          return actions.filter((a) => a.shot);
        default:
          return actions;
      }
    default:
      return actions;
  }
};

const getTeamPlaylistActions = ({ actions, playlistObject }) => {
  switch (playlistObject.param) {
    case "all-attacks":
    case "all-defences":
      return actions.filter((a) => a.startAttackIndex || a.lastActionOfAttack);
    case "all-attacks-with-a-goal":
    case "all-defences-with-a-goal": {
      const attacksWithGoals = actions.reduce((acc, val) => {
        if (
          val.goal &&
          !acc.find(
            (a) =>
              a.attackIndex === val.attackIndex && a.matchId === val.matchId
          )
        ) {
          acc.push(val);
        }
        return acc;
      }, []);
      return actions.filter(
        (a) =>
          (a.startAttackIndex &&
            attacksWithGoals.find(
              (g) =>
                g.attackIndex === a.startAttackIndex && g.matchId === a.matchId
            )) ||
          (a.lastActionOfAttack &&
            attacksWithGoals.find(
              (g) => g.attackIndex === a.attackIndex && g.matchId === a.matchId
            ))
      );
    }
    case "all-goals":
    case "all-goals-against":
      return actions.filter((a) => a.goal);

    case "all-shots":
      return actions.filter((a) => a.shot);

    default:
      return actions;
  }
};

export const processRenderAndCueOnPlaylistMatches = ({
  matches,
  allActions,
  playlistObject,
  setCurrentAction,
  offsetBefore,
  renderIndex,
  cueIndex,
}) => {
  return matches
    .filter((match) => {
      return (
        !playlistObject.matchId || match.matchId === playlistObject.matchId
      );
    })
    .filter((match) => {
      return allActions.find((a) => a.matchId === match.matchId);
    })
    .map((match, i) => {
      match.renderVideo = false;
      match.showVideo = false;
      if (i === renderIndex) {
        const matchOneStartAction = allActions.find(
          (a) => a.matchId === match.matchId
        );
        if (matchOneStartAction) {
          setCurrentAction(matchOneStartAction);
          match.renderVideo = true;
          match.showVideo = true;
          match.url = `${match.videoURL}#t=${
            matchOneStartAction.createdAt - offsetBefore
          }`;
        }
      }
      if (i === cueIndex) {
        const matchTwoStartAction = allActions.find(
          (a) => a.matchId === match.matchId
        );
        if (matchTwoStartAction) {
          match.renderVideo = true;
          match.showVideo = false;
          match.url = `${match.videoURL}#t=${
            matchTwoStartAction.createdAt - offsetBefore
          }`;
        }
      }

      return match;
    });
};

export const processGoToPlaylistMatch = ({
  currentAction,
  allMatches,
  direction,
  loopPlaylist,
  allActions,
  offsetBefore,
  match,
  setCurrentAction,
  playlistObject,
  setMatches,
}) => {
  const currentMatchId = currentAction.matchId;
  const oldVideoIndex = allMatches.findIndex(
    (m) => m.matchId === currentMatchId
  );
  let renderIndex, cueIndex;
  if (match) {
    renderIndex = allMatches.findIndex((m) => m.matchId === match.matchId);
    cueIndex =
      renderIndex || renderIndex === 0
        ? renderIndex === allMatches.length - 1
          ? loopPlaylist
            ? 0
            : null
          : renderIndex + 1
        : null;
  } else {
    switch (direction) {
      case "next":
        renderIndex =
          oldVideoIndex === allMatches.length - 1
            ? loopPlaylist
              ? 0
              : null
            : oldVideoIndex + 1;
        cueIndex =
          renderIndex || renderIndex === 0
            ? renderIndex === allMatches.length - 1
              ? loopPlaylist
                ? 0
                : null
              : renderIndex + 1
            : null;
        break;
      case "previous":
        renderIndex =
          oldVideoIndex === 0
            ? loopPlaylist
              ? allMatches.length - 1
              : null
            : oldVideoIndex - 1;
        cueIndex =
          renderIndex || renderIndex === 0
            ? renderIndex === 0
              ? loopPlaylist
                ? allMatches.length - 1
                : null
              : renderIndex - 1
            : null;
        break;
      default:
    }
  }

  setMatches(
    processRenderAndCueOnPlaylistMatches({
      matches: allMatches,
      allActions,
      playlistObject,
      setCurrentAction,
      offsetBefore,
      renderIndex,
      cueIndex,
    })
  );

  return;
};
