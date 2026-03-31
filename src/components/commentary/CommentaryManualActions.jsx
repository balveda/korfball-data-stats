import React, { useEffect, useRef, useState } from "react";
import styled from "styled-components";

import { Delete } from "@styled-icons/material/Delete";

import CustomIcon from "../common/CustomIcon";
import SpriteIcon from "./../common/SpriteIcon";

import CustomScrollContainer from "./../common/CustomScrollContainer";

import { DELETE_MANUAL_GOAL } from "../../hooks/commentary/commentaryDataTypes";
import { createOrdinal } from "utils/formatText";

const CommentaryManualActions = ({
  match,
  players,
  teams,
  commentaryData,
  dispatchCommentaryData,
  uiState,
  showFullScreen,
}) => {
  const areTeamsReversed = match.homeTeamId === teams[1].homeTeamId;
  const commentaryMatch = commentaryData.manualMatches.find(
    (m) => m.matchId === match.matchId
  );
  const actions = commentaryMatch
    ? commentaryMatch.actions.filter((a) => a.goal)
    : [];
  let homeScore = 0;
  let awayScore = 0;
  actions.map((action, index) => {
    if (action.goal) {
      const homeGoalScored =
        !areTeamsReversed && action.teamId === match.homeTeamId;
      action.homeScore = homeScore + (homeGoalScored ? 1 : 0);
      action.awayScore = awayScore + (!homeGoalScored ? 1 : 0);
      homeScore = action.homeScore;
      awayScore = action.awayScore;
      action.index = index;
    }
    return action;
  });

  const topSectionRef = useRef();
  const containerRef = useRef(null);
  const rowRef = useRef(null);
  const [ballSize, setBallSize] = useState(15);
  const [bottomSectionHeight, setBottomSectionHeight] = useState(0);

  useEffect(() => {
    const rowHeight = rowRef.current.offsetHeight;
    setBallSize(rowHeight / 3);
  }, []);

  useEffect(() => {
    if (!bottomSectionHeight) {
      setBottomSectionHeight(
        topSectionRef?.current
          ? uiState.windowHeight -
              topSectionRef.current.getBoundingClientRect().height -
              (showFullScreen ? 20 : 120)
          : 0
      );
    }
  }, [bottomSectionHeight, showFullScreen, uiState.windowHeight]);

  const scrollbarsHeight = showFullScreen
    ? bottomSectionHeight
    : rowRef.current?.offsetHeight
    ? actions.length * rowRef.current.offsetHeight + 20
    : 100;

  const scrollbarStyle = {
    width: "100%",
    paddingTop: "10px",
    display: "flex",
    flexDirection: "column",
    height: `${scrollbarsHeight}px`,
    minHeight: `${bottomSectionHeight / 2}px`,
    maxHeight: `${bottomSectionHeight}px`,
  };

  return (
    <Container showFullScreen={showFullScreen} ref={containerRef}>
      <TopSection ref={topSectionRef}>
        <HeaderRow>Goals</HeaderRow>
      </TopSection>
      {actions.length > 0 && (
        <CustomScrollContainer style={scrollbarStyle}>
          {[...actions].reverse().map((action, index) => {
            const playerGoals =
              action.goal === 1
                ? [...actions]
                    .slice(0, actions.length - index)
                    .reduce((acc, val) => {
                      return val.goal && val.playerId === action.playerId
                        ? acc + 1
                        : acc;
                    }, 0)
                : null;
            const player = players.find((p) => action.playerId === p.playerId);
            return (
              <ActionRow
                key={action.actionId}
                stripe={index % 2 === 0}
                ref={rowRef}
              >
                {action.goal === 1 && (
                  <>
                    <BallIcon iconType="ball" size={ballSize} />
                    {player ? (
                      <PlayerToken
                        teams={teams}
                        player={players.find(
                          (p) => p.playerId === action.playerId
                        )}
                        playerGoals={playerGoals}
                        ballSize={ballSize}
                      />
                    ) : (
                      <TeamToken
                        team={teams.find((t) => t.teamId === action.teamId)}
                      />
                    )}
                  </>
                )}
                <ScoreSection>
                  {index === 0 && (
                    <MetaButton
                      onClick={() => {
                        dispatchCommentaryData({
                          type: DELETE_MANUAL_GOAL,
                          payload: {
                            actionId: action.actionId,
                          },
                        });
                      }}
                    >
                      <DeleteIcon
                        height={(ballSize * 3) / 2}
                        width={(ballSize * 3) / 2}
                      />
                      <ButtonText>Delete</ButtonText>
                    </MetaButton>
                  )}
                  <ScorelineText>
                    {areTeamsReversed
                      ? `${action.awayScore}-${action.homeScore}`
                      : `${action.homeScore}-${action.awayScore}`}
                  </ScorelineText>
                </ScoreSection>
              </ActionRow>
            );
          })}
        </CustomScrollContainer>
      )}
      {actions.length === 0 && (
        <ActionRow ref={rowRef}>
          <NoDataIndicator>No goals yet</NoDataIndicator>
        </ActionRow>
      )}
    </Container>
  );
};

export default CommentaryManualActions;

const PlayerToken = ({ player, teams, playerGoals }) => {
  const team = teams.find((t) => t.teamId === player.teamId);
  return (
    <PlayerWrapper colour={team.colour} textColour={team.textColour}>
      {!!player.shirtInteger && (
        <ShirtNumber>{player.shirtInteger}</ShirtNumber>
      )}
      <PlayerName>{player.playerName}</PlayerName>
      {playerGoals > 0 && (
        <PlayerLabel>{`(${createOrdinal(playerGoals)} goal)`}</PlayerLabel>
      )}
    </PlayerWrapper>
  );
};

const TeamToken = ({ team }) => {
  if (!team) return null;
  return (
    <TeamWrapper colour={team.colour} textColour={team.textColour}>
      <SpriteIcon item={team} height={16} />
      <TeamName>{team.teamName}</TeamName>
    </TeamWrapper>
  );
};

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
`;

const TopSection = styled.div`
  display: flex;
  flex-direction: column;
`;

const ScorelineText = styled.div`
  display: flex;
  white-space: nowrap;
`;

const TeamWrapper = styled.div`
  display: flex;
  align-items: center;
  margin: 10px;
  flex-direction: row;
  color: ${(props) => props.textColour};
  background-color: ${(props) => props.colour};
  border-radius: 5px;
`;

const TeamName = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  white-space: nowrap;
  padding: 5px;
`;

const NoDataIndicator = styled.div`
  display: flex;
  margin: auto;
  padding: 30px;
  opacity: 0.8;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  text-decoration: none;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.buttonBorderActive};
    opacity: ${(props) => (props.active ? 1 : 0.8)};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  cursor: pointer;
  border-radius: 4px;
  margin: 5px 5px 5px auto;
  height: 40px;
  padding: 5px;
  opacity: ${(props) => (props.active ? 1 : 0.7)};
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  border: ${(props) =>
    props.active
      ? `1px solid ${props.theme.commentary.colours.buttonBorderActive}`
      : "1px solid transparent"};
  user-select: none;
`;

const ButtonText = styled.div`
  display: none;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
  text-decoration: none;
  width: ${[(props) => (props.width ? props.width : null)]};
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

const PlayerName = styled.div`
  display: flex;
  flex-direction: row;
  margin-left: 5px;
  align-items: center;
  white-space: nowrap;
`;

const ShirtNumber = styled.div`
  display: flex;
  justify-content: center;
  margin: 0 2px 0 5px;
  justify-content: right;
`;

const ActionRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 0;
  padding: 2px 5px 2px 0;
  background-color: ${(props) =>
    props.stripe ? props.theme.commentary.colours.modalBackgroundStripe : null};
`;

const HeaderRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 0;
  padding: 2px 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text3}px;
  border-bottom: 1px solid
    ${(props) => props.theme.commentary.colours.modalDivider};
`;

const PlayerWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 5px;
  flex-wrap: nowrap;
  color: ${(props) => props.textColour};
  background-color: ${(props) => props.colour};
  border-radius: 5px;
  padding: 7px 6px 7px 0px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text5}px;
`;

const BallIcon = styled(CustomIcon)`
  display: flex;
`;

const DeleteIcon = styled(Delete)`
  display: flex;
  opacity: 0.8;
  height: ${(props) => props.height}px;
  width: ${(props) => props.width}px;
`;

const ScoreSection = styled.div`
  display: flex;
  margin: 0 0 0 auto;
  font-size: ${(props) => props.theme.commentary.fontSizes.text5}px;
  justify-content: right;
  align-items: center;
`;

const PlayerLabel = styled.div`
  display: flex;
  flex-direction: row;
  margin-left: 5px;
  align-items: center;
  white-space: nowrap;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;
