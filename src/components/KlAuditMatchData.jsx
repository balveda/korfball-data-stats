import React from "react";
import styled from "styled-components";

import { TeamToken } from "./common/Tokens";

const getUpdatedPlayers = (props) => {
  const { actions } = props;
  const players = JSON.parse(JSON.stringify(props.players));

  const lastAction = actions.length ? actions[actions.length - 1] : null;

  const subActions = lastAction
    ? actions.filter(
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

  return players;
};

const KlAuditMatchData = ({
  players,
  teams,
  actions,
  match,
  competitionMatchIds,
}) => {
  const startTeam = teams.find((t) => t.teamId === match.startTeamId);
  const currentPlayers = getUpdatedPlayers({ players, actions: [actions[0]] });
  const currentIndex = competitionMatchIds.findIndex(
    (m) => m === match.matchId
  );
  const previousMatchId =
    currentIndex > 0 ? competitionMatchIds[currentIndex - 1] : null;
  const nextMatchId =
    currentIndex < competitionMatchIds.length - 1
      ? competitionMatchIds[currentIndex + 1]
      : null;

  const fourPlayersInAllDivisions = actions.reduce((acc, val) => {
    if (val.attackDivisionId.slice(1, -1).split("-").length !== 4) return false;
    if (val.defenceDivisionId.slice(1, -1).split("-").length !== 4)
      return false;
    if (val.otherEndAttackDivisionId.slice(1, -1).split("-").length !== 4)
      return false;
    if (val.otherEndDefenceDivisionId.slice(1, -1).split("-").length !== 4)
      return false;
    return acc;
  }, true);

  return (
    <Container>
      <Row>
        {previousMatchId && (
          <MetaButtonLink href={`/kl-match-statistics/${previousMatchId}`}>
            <Text>{`Previous match ${previousMatchId}`}</Text>
          </MetaButtonLink>
        )}
        {nextMatchId && (
          <MetaButtonLink href={`/kl-match-statistics/${nextMatchId}`}>
            <Text>{`Next match ${nextMatchId}`}</Text>
          </MetaButtonLink>
        )}
      </Row>
      <Row>
        <StatLabel>Start team</StatLabel>
        <StatValue>
          <TeamToken team={startTeam} />
        </StatValue>
      </Row>
      <Row>
        <StatLabel>Current players in each division</StatLabel>
        {["homeA", "homeD", "awayA", "awayD"].map((divisionLabel) => {
          const numberOfPlayers = currentPlayers.filter(
            (p) => p.divisionLabel === divisionLabel
          ).length;
          return (
            <StatWrapper key={divisionLabel}>
              <StatLabel>{divisionLabel}</StatLabel>
              <StatWarningValue warning={numberOfPlayers !== 4}>
                {numberOfPlayers}
              </StatWarningValue>
            </StatWrapper>
          );
        })}
      </Row>
      <Row>
        <StatLabel>4 players in all divisions</StatLabel>
        <StatWarningValue warning={!fourPlayersInAllDivisions}>
          {fourPlayersInAllDivisions ? "good" : "bad"}
        </StatWarningValue>
      </Row>
      <Row>
        <StatLabel>Actions</StatLabel>
        <StatValue>{actions.length}</StatValue>
      </Row>
    </Container>
  );
};

export default KlAuditMatchData;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 14px;
  width: 100%;
  flex-grow: 1;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  padding: 3px;
`;

const StatWrapper = styled.div`
  display: flex;
  align-items: center;
`;

const StatLabel = styled.div`
  display: flex;
  align-items: center;
  padding: 3px;
`;

const StatValue = styled.div`
  display: flex;
  align-items: center;
  padding: 3px;
  background-color: ${(props) => (props.warning ? "red" : null)};
`;

const StatWarningValue = styled.div`
  display: flex;
  align-items: center;
  padding: 3px;
  justify-content: center;
  background-color: ${(props) => (props.warning ? "red" : null)};
  border-radius: 5px;
  opacity: 0.8;
`;

const MetaButtonLink = styled.a`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
  text-decoration: none;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.buttonBackground};
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
`;

const Text = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
`;
