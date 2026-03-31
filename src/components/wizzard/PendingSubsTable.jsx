import React from "react";
import styled from "styled-components";

import { Input as MakeSubIcon } from "@styled-icons/material/Input";

import IconWrapper from "../common/IconWrapper";
import SpriteIcon from "../common/SpriteIcon";
import CustomScrollContainer from "../common/CustomScrollContainer";

import { getActivePendingSubs } from "../../utils/matchCaptureHelperFunctions";

import { PROCESS_PENDING_SUB } from "../../hooks/wizzardTypes";

const PlayerToken = ({ player, teams }) => {
  const team = teams.find((t) => t.teamId === player.teamId);
  return (
    <PlayerWrapper colour={team.colour}>
      <SpriteIcon item={team} height={14} />
      {!!player.shirtNumber && <ShirtNumber>{player.shirtNumber}</ShirtNumber>}
      <PlayerName>{player.playerName}</PlayerName>
    </PlayerWrapper>
  );
};

const PendingSubsTable = ({
  pendingSubs,
  players,
  teams,
  wizzardState,
  dispatchWizzardState,
  videoState,
  allActions,
}) => {
  const makePendingSub = ({ subAction }) => {
    dispatchWizzardState({
      type: PROCESS_PENDING_SUB,
      payload: {
        value: {
          ...wizzardState[0],
          ...subAction,
          actionId: wizzardState[0].actionId,
          matchId: wizzardState[0].matchId,
          createdAt: videoState.playedSeconds,
          realTimeCreatedAt: Date.now(),
        },
      },
    });
  };

  const lastAction = allActions.length
    ? allActions[allActions.length - 1]
    : null;

  const currentScore = lastAction
    ? lastAction.clockStatus === "matchNotStarted"
      ? 0
      : lastAction.homeScore + lastAction.awayScore
    : null;

  const { activePendingSubs } = getActivePendingSubs({
    pendingSubs,
    allActions,
    players,
  });
  return (
    <Container>
      <CustomScrollContainer>
        {activePendingSubs.map((action) => {
          const playerIn = players.find(
            (p) => p.playerId === action.playerInId
          );
          const playerOut = players.find(
            (p) => p.playerId === action.playerOutId
          );
          action.substitutionGender = playerIn ? playerIn.playerGender : null;
          return (
            <ActionWrapper key={action.actionId}>
              <Row>
                <LabelText>Off:</LabelText>
                <PlayerOut>
                  {playerOut && PlayerToken({ player: playerOut, teams })}
                </PlayerOut>

                <ScoreSection>
                  {`due in ${
                    currentScore || currentScore === 0
                      ? action.totalScore - currentScore
                      : "?"
                  } goals`}
                </ScoreSection>
              </Row>
              <Row>
                <LabelText>On:</LabelText>
                <PlayerIn>
                  {playerIn && PlayerToken({ player: playerIn, teams })}
                </PlayerIn>
                <ButtonsSection>
                  <IconWrapper
                    size={22}
                    onClick={() => makePendingSub({ subAction: action })}
                  >
                    <MakeSubIcon />
                  </IconWrapper>
                </ButtonsSection>
              </Row>
            </ActionWrapper>
          );
        })}
      </CustomScrollContainer>
    </Container>
  );
};

export default PendingSubsTable;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 16px;
  width: 100%;
  max-width: 700px;
  min-width: 600px;
  height: 400px;
`;

const Row = styled.div`
  display: flex;
  width: 100%;
  padding: 5px;
`;

const ActionWrapper = styled.div`
  display: flex;
  flex-direction: column;
  border-bottom: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  padding: 5px;
`;

const PlayerWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
`;

const ScoreSection = styled.div`
  display: flex;
  align-items: center;
  margin-left: auto;
`;

const PlayerName = styled.div`
  display: flex;
`;

const ShirtNumber = styled.div`
  display: flex;
  margin-right: 5px;
  margin-left: 5px;
`;

const PlayerOut = styled.div`
  display: flex;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 2;
`;

const PlayerIn = styled.div`
  display: flex;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 2;
`;

const ButtonsSection = styled.div`
  display: flex;
  margin-left: auto;
`;

const LabelText = styled.div`
  display: flex;
  align-items: center;
  margin-right: 5px;
  width: 30px;
`;
