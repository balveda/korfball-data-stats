import React, { useRef, useEffect, useState } from "react";
import styled from "styled-components";

import { useUiState } from "../../context/UiContext";

import { Logout as SubOutIcon } from "@styled-icons/material/Logout";

import SpriteIcon from "../common/SpriteIcon";

import CustomIcon from "../common/CustomIcon";
import { CardToken } from "../common/Tokens";

import IconWrapper from "../common/IconWrapper";

import { createOrdinal } from "utils/formatText";

const CommentaryAction = ({
  match,
  players,
  teams,
  action,
  handleShowPlayer,
  accent,
  actions,
}) => {
  const showTeamLogos = true;
  const showTeamColours = false;
  const uiState = useUiState();
  const styleObject = uiState.commentaryStyles[0];
  const topSectionRef = useRef();
  const rowRef = useRef(null);
  const [ballSize, setBallSize] = useState(18);
  const [bottomSectionHeight, setBottomSectionHeight] = useState(0);
  const areTeamsReversed = match.homeTeamId === teams[1].teamId;

  useEffect(() => {
    const rowHeight = rowRef.current.offsetHeight;
    setBallSize(rowHeight / 2);
  }, []);

  useEffect(() => {
    if (!bottomSectionHeight) {
      setBottomSectionHeight(
        topSectionRef?.current
          ? uiState.windowHeight -
              topSectionRef.current.getBoundingClientRect().height -
              50
          : 0
      );
    }
  }, [bottomSectionHeight, uiState.windowHeight]);

  return (
    <ActionRow key={action.actionId} accent={accent} ref={rowRef}>
      <MatchTime>{`${action.time}`}</MatchTime>
      {action.type === "comment" && (
        <CommentLabel>{action.comment}</CommentLabel>
      )}
      {action.type === "card" && (
        <>
          <CustomIcon iconType="giveCard" size={30} fill={action.color} />
          <CardToken action={{ cardType: action.color }} />
          <PlayerToken
            teams={teams}
            player={players.find((p) => p.playerId === action.playerId)}
            height={18}
            styleObject={styleObject}
            showTeamLogos={showTeamLogos}
            handleShowPlayer={handleShowPlayer}
            showTeamColours={showTeamColours}
          />
        </>
      )}
      {action.type === "score" && (
        <>
          <CustomIcon iconType="ball" size={ballSize / 1.2} />
          <PlayerToken
            teams={teams}
            player={players.find((p) => p.playerId === action.playerId)}
            playerGoals={
              action.type === "score"
                ? actions.reduce((acc, val) => {
                    return val.goal &&
                      val.playerId === action.playerId &&
                      val.actionId <= action.actionId
                      ? acc + 1
                      : acc;
                  }, 0)
                : null
            }
            height={18}
            styleObject={styleObject}
            action={action}
            showTeamLogos={showTeamLogos}
            handleShowPlayer={handleShowPlayer}
            showTeamColours={showTeamColours}
          />
        </>
      )}
      {action.type === "substitution" && (
        <SubsSection>
          <SubSection>
            <IconWrapper size={ballSize}>
              <SubOutIcon />
            </IconWrapper>

            <InWrapper>In:</InWrapper>
            <PlayerToken
              teams={teams}
              player={players.find((p) => p.playerId === action.playerInId)}
              height={18}
              styleObject={styleObject}
              showTeamLogos={showTeamLogos}
              showTeamColours={showTeamColours}
              onClick={() =>
                handleShowPlayer
                  ? handleShowPlayer({ playerId: action.playerId })
                  : null
              }
            />
          </SubSection>
          <SubSection>
            <IconWrapper size={ballSize}>
              <SubInIcon />
            </IconWrapper>
            <InWrapper>Out:</InWrapper>
            <PlayerToken
              teams={teams}
              player={players.find((p) => p.playerId === action.playerOutId)}
              height={18}
              styleObject={styleObject}
              showTeamLogos={showTeamLogos}
              showTeamColours={showTeamColours}
              onClick={() =>
                handleShowPlayer
                  ? handleShowPlayer({ playerId: action.playerId })
                  : null
              }
            />
          </SubSection>
        </SubsSection>
      )}
      <ScoreSection>
        {areTeamsReversed
          ? `${action.awayScore}-${action.homeScore}`
          : `${action.homeScore}-${action.awayScore}`}
      </ScoreSection>
    </ActionRow>
  );
};

export default CommentaryAction;

const PlayerToken = ({
  player,
  teams,
  height,
  playerGoals,
  styleObject,
  showTeamLogos,
  handleShowPlayer,
  showTeamColours,
}) => {
  const team = teams.find((t) => t.teamId === player.teamId);
  return (
    <PlayerWrapper>
      {showTeamLogos && <SpriteIcon item={team} height={height} />}
      {!!player.shirtInteger && (
        <ShirtNumber
          backgroundColour={
            showTeamColours ? team[styleObject.shirtNumberBackground] : null
          }
          textColour={
            showTeamColours ? team[styleObject.shirtNumberText] : null
          }
        >
          {player.shirtInteger}
        </ShirtNumber>
      )}
      <PlayerName
        onClick={() =>
          handleShowPlayer
            ? handleShowPlayer({ playerId: player.playerId })
            : null
        }
        clickable={!!handleShowPlayer}
      >
        {player.playerName}
      </PlayerName>
      {playerGoals > 0 && (
        <SmallLabel>{`- ${createOrdinal(playerGoals)}`}</SmallLabel>
      )}
    </PlayerWrapper>
  );
};

const InWrapper = styled.div`
  display: flex;
  width: 35px;
  align-items: center;
`;

const MatchTime = styled.div`
  display: flex;
  width: 30px;
  justify-content: right;
  padding-right: 5px;
`;

const SubsSection = styled.div`
  display: flex;
  flex-direction: column;
  border-left: 1px solid
    ${(props) => props.theme.commentary.colours.whiteOpacity20};
`;

const SubSection = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  align-items: center;
  padding-left: 4px;
`;

const PlayerName = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  white-space: nowrap;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
`;

const SmallLabel = styled.div`
  display: flex;
  flex-direction: row;
  margin-left: 3px;
  align-items: center;
  white-space: nowrap;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
`;

const ShirtNumber = styled.div`
  display: flex;
  margin: 0 5px;
  width: 24px;
  justify-content: right;
  background-color: ${(props) => props.backgroundColour};
  color: ${(props) => props.colour};
  padding: 0 3px;
  border-radius: 3px;
`;

const ActionRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 0;
  padding: 2px 10px 2px 5px;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
`;

const PlayerWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-right: 5px;
  flex-wrap: nowrap;
  color: ${(props) => props.textColour};
  padding: 5px;
  max-width: 80%;
  overflow: hidden;
`;

const CommentLabel = styled.div`
  display: flex;
  padding: 5px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  opacity: 0.8;
`;

const ScoreSection = styled.div`
  display: flex;
  margin-left: auto;
  width: 80px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  justify-content: right;
`;

const SubInIcon = styled(SubOutIcon)`
  transform: rotate(180deg);
`;
