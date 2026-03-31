import React from "react";

import KlMatchPlayersTable from "./KlMatchPlayersTable";

import { getPlayersStats } from "../utils/klPlayersFunctions";
// attackDivisionId: String,
// defenceDivisionId: String,
// otherEndAttackDivisionId: String,
// otherEndDefenceDivisionId: String,

const getInDivisionNow = ({ lastAction, playerId, divisionLabel }) => {
  const targetHomeVsAway = divisionLabel.substring(0, 4);
  const targetRole = divisionLabel.substring(4, 5);
  const attackHomeVsAway = lastAction.attackDivision.substring(0, 4);
  const attackRole = lastAction.attackDivision.substring(4, 5);
  if (targetHomeVsAway === attackHomeVsAway) {
    if (targetRole === attackRole)
      return lastAction.attackDivisionId.includes(`-${playerId}-`);
    if (targetRole !== attackRole)
      return lastAction.otherEndDefenceDivisionId.includes(`-${playerId}-`);
  } else {
    if (targetRole === attackRole)
      return lastAction.otherEndAttackDivisionId.includes(`-${playerId}-`);
    if (targetRole !== attackRole)
      return lastAction.defenceDivisionId.includes(`-${playerId}-`);
  }
  return false;
};

const KlDivisionPlayers = ({
  division,
  teams,
  players,
  actions,
  linkPlayers = true,
}) => {
  const divisionAttackActions = actions.filter(
    (a) => a.attackDivision === division.divisionLabel
  );

  const divisionPlayerIds = [];
  divisionAttackActions.forEach((action) => {
    const playerIds = action.attackDivisionId
      .slice(1, -1)
      .split("-")
      .map((p) => parseInt(p));
    divisionPlayerIds.push(
      ...playerIds.filter((p) => !divisionPlayerIds.includes(p))
    );
  });
  const divisionDefenceActions = actions.filter(
    (a) => a.defenceDivision === division.divisionLabel
  );

  divisionDefenceActions.forEach((action) => {
    const playerIds = action.defenceDivisionId
      .slice(1, -1)
      .split("-")
      .map((p) => parseInt(p));
    divisionPlayerIds.push(
      ...playerIds.filter((p) => !divisionPlayerIds.includes(p))
    );
  });

  const lastAction = actions.length ? actions[actions.length - 1] : null;

  let divisionPlayers;
  if (lastAction) {
    divisionPlayers = getPlayersStats({
      players: players.filter((p) => divisionPlayerIds.includes(p.playerId)),
      actions: divisionAttackActions,
    }).map((player) => {
      player.offPitch = !getInDivisionNow({
        lastAction,
        playerId: player.playerId,
        divisionLabel: division.divisionLabel,
      });
      return player;
    });
  } else {
    divisionPlayers = players
      .filter((p) => p.divisionLabel === division.divisionId)
      .map((p) => {
        p.statsObject = {};
        return p;
      });
  }

  return (
    <KlMatchPlayersTable
      teams={teams}
      players={divisionPlayers}
      noScroll={true}
      linkPlayers={linkPlayers}
    />
  );
};

export default KlDivisionPlayers;
