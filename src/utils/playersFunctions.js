import { createShotsObjects } from "./updateStatsFunctions";

export const getUpdatedPlayers = (props) => {
  const { actions, allActions } = props;
  const players = JSON.parse(
    JSON.stringify(
      props.players.map((p) => {
        p.divisionLabel = p.startingPosition;
        return p;
      })
    )
  );

  const lastAction = actions.length ? actions[actions.length - 1] : null;

  const subActions = lastAction
    ? allActions.filter(
        (a) =>
          a.actionType === "substitution" &&
          a.actionIndex <= lastAction.actionIndex
      )
    : [];
  if (subActions.length) {
    subActions.forEach((action) => {
      const playerOut = players.find(
        (player) => player.playerId === action.playerOutId
      );
      const playerOutDivisionLabel = playerOut.divisionLabel;
      const playerIn = players.find(
        (player) => player.playerId === action.playerInId
      );
      playerIn.divisionLabel = playerOutDivisionLabel;
      playerOut.divisionLabel = `${playerOutDivisionLabel.substring(0, 4)}Sub`;
    });
  }

  return [
    ...players.map((player) => {
      return getPlayerStats({ player, actions });
    }),
  ];
};

export const getPlayersStats = ({ actions, players }) => {
  return [
    ...players.map((player) => {
      return getPlayerStats({ player, actions });
    }),
  ];
};

export const getPlayerStats = ({ player, actions }) => {
  player.shots = actions.reduce((acc, val) => {
    return val.shot &&
      val.shootingPlayerId === player.playerId &&
      val.whistleType !== "penalty"
      ? acc + 1
      : acc;
  }, 0);
  player.goals = actions.reduce((acc, val) => {
    return val.goal && val.shootingPlayerId === player.playerId ? acc + 1 : acc;
  }, 0);

  player.shotsObjects = createShotsObjects(
    actions.filter((a) => a.shootingPlayerId === player.playerId && a.shot)
  );

  player.shotGoalRatio = player.shots ? player.goals / player.shots : null;

  const numberOfMissedShots = actions.reduce((acc, val) => {
    return val.shot &&
      val.shootingPlayerId === player.playerId &&
      !val.goal &&
      val.whistleType !== "penalty"
      ? acc + 1
      : acc;
  }, 0);

  const numberOfMissedShotsRetained = actions.reduce((acc, val) => {
    return val.shot &&
      val.shootingPlayerId === player.playerId &&
      !val.goal &&
      !val.changeOfPossessionn &&
      val.whistleType !== "penalty"
      ? acc + 1
      : acc;
  }, 0);

  player.ratioOfMissedShotsRetained = numberOfMissedShots
    ? numberOfMissedShotsRetained / numberOfMissedShots
    : 0;

  player.assists = actions.reduce((acc, val) => {
    return val.assistPlayerId === player.playerId ? acc + 1 : acc;
  }, 0);
  player.collections = actions.reduce((acc, val) => {
    return val.collectPlayerId === player.playerId ? acc + 1 : acc;
  }, 0);
  player.totalStats = player.shots + player.assists + player.collections;
  return player;
};

export const getPlayerStatsFromMatchesStats = (props) => {
  const players = JSON.parse(JSON.stringify(props.players));
  const { competitionId, competitions } = props;
  if (competitionId) {
    players.map((player) => {
      player.matchesStats = [
        ...player.matchesStats.filter((m) => m.competitionId === competitionId),
      ];
      return player;
    });
  }
  return players
    .map((player) => {
      player.playerId = player.uniquePlayerId;
      player.goals = player.matchesStats.reduce((acc, val) => {
        return val.wkPlayerId === player.wkPlayerId ? acc + val.goals : acc;
      }, 0);
      player.shots = player.matchesStats.reduce((acc, val) => {
        return val.wkPlayerId === player.wkPlayerId ? acc + val.shots : acc;
      }, 0);
      player.numberOfAssists = player.matchesStats.reduce((acc, val) => {
        return val.wkPlayerId === player.wkPlayerId ? acc + val.assists : acc;
      }, 0);
      player.numberOfOffensiveRetentions = player.matchesStats.reduce(
        (acc, val) => {
          return val.wkPlayerId === player.wkPlayerId
            ? acc + val.offensiveRetentions
            : acc;
        },
        0
      );
      player.shotPercentage = player.shots ? player.goals / player.shots : 0;
      player.numberOfAttacks = player.matchesStats.reduce((acc, val) => {
        return val.wkPlayerId === player.wkPlayerId
          ? acc + val.numberOfAttacks
          : acc;
      }, 0);
      player.numberOfDefences = player.matchesStats.reduce((acc, val) => {
        return val.wkPlayerId === player.wkPlayerId
          ? acc + val.numberOfDefences
          : acc;
      }, 0);
      player.attackGoals = player.matchesStats.reduce((acc, val) => {
        return val.wkPlayerId === player.wkPlayerId
          ? acc + val.attackGoals
          : acc;
      }, 0);
      player.defenceGoals = player.matchesStats.reduce((acc, val) => {
        return val.wkPlayerId === player.wkPlayerId
          ? acc + val.defenceGoals
          : acc;
      }, 0);
      player.attackSuccess = player.attackGoals / player.numberOfAttacks;
      player.defenceSuccess = 1 - player.defenceGoals / player.numberOfDefences;
      player.goalsPerAttack = player.goals / player.numberOfAttacks;
      player.assistsPerAttack = player.numberOfAssists / player.numberOfAttacks;
      player.offensiveRetentionsPerAttack =
        player.numberOfOffensiveRetentions / player.numberOfAttacks;
      player.colour = competitions.find(
        (c) => c.competitionId === player.competitionId
      ).colour;
      return player;
    })
    .filter((p) => p.numberOfAttacks);
};
