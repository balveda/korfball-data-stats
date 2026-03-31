import React from "react";

import MatchPlayersTable from "./MatchPlayersTable";

import { getUpdatedPlayers } from "../utils/playersFunctions";

const getPlayerCurrentDivision = ({ actions, playerInId, basePlayers }) => {
  const players = JSON.parse(JSON.stringify(basePlayers));
  const subActions = actions.filter((a) => a.actionType === "substitution");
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
  return players.find((p) => p.playerId === playerInId).divisionLabel;
};

const DivisionPlayers = ({
  division,
  teams,
  basePlayers,
  actions,
  allActions,
  linkPlayers = true,
}) => {
  const subActions = actions.filter((a) => a.actionType === "substitution");
  if (subActions.length) {
    subActions.forEach((action) => {
      action.subDivisionLabel = getPlayerCurrentDivision({
        actions: actions.filter((a) => a.actionIndex <= action.actionIndex),
        playerInId: action.playerInId,
        basePlayers,
      });
    });
  }
  const startingPlayerIds = basePlayers
    .filter((p) => p.startingPosition === division.divisionLabel)
    .map((p) => p.playerId);

  const divisionPlayerIds = actions.reduce(
    (acc, val) => {
      if (
        val.actionType === "substitution" &&
        val.subDivisionLabel === division.divisionLabel &&
        !acc.includes(val.playerInId)
      ) {
        acc.push(val.playerInId);
      }
      return acc;
    },
    [...startingPlayerIds]
  );

  const divisionPlayers = getUpdatedPlayers({
    players: basePlayers,
    allActions,
    actions: actions.filter(
      (a) =>
        a.actionType === "substitution" ||
        a.attackDivision === division.divisionLabel
    ),
  })
    .filter((p) => divisionPlayerIds.includes(p.playerId))
    .map((player) => {
      player.offPitch = division.divisionLabel !== player.divisionLabel;
      return player;
    });

  return (
    <MatchPlayersTable
      teams={teams}
      players={divisionPlayers}
      noScroll={true}
      linkPlayers={linkPlayers}
    />
  );
};

export default DivisionPlayers;
