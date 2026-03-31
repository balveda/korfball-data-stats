import React, { useRef } from "react";
import styled from "styled-components";

import WkCommentaryPlayer from "./WkCommentaryPlayer";

import { getPlayersForActionRow } from "../../utils/createCommentaryFunctions";

const CommentaryNotificationElement = ({
  players,
  teams,
  actions,
  commentaryData,
  match,
  factoids,
  showActionType = true,
  biggestFontSize = 25,
  action,
}) => {
  const { showTeamColours } = commentaryData;
  const innerActionRef = useRef();

  const { scoringPlayer, subInPlayer, subOutPlayer, cardPlayer } =
    getPlayersForActionRow({ action, actions, players, teams, match });

  return (
    <Container>
      <Row>
        {showActionType && (
          <ActionTypeSection>
            {action.type === "score" && (
              <ActionTypeLabel>GOAL:</ActionTypeLabel>
            )}
            {action.type === "substitution" && (
              <ActionTypeLabel>Out:</ActionTypeLabel>
            )}
            {action.type === "giveCard" && (
              <ActionTypeLabel>Card:</ActionTypeLabel>
            )}
          </ActionTypeSection>
        )}
        <InnerAction ref={innerActionRef}>
          {action.type === "comment" && (
            <CommentLabel>{action.comment}</CommentLabel>
          )}
          {action.type === "card" && (
            <WkCommentaryPlayer
              player={cardPlayer}
              teams={teams}
              showInputControls={false}
              handleSetActivePlayer={null}
              showFullScreen={false}
              commentaryData={commentaryData}
              handleShowPlayer={null}
              showTeamColours={showTeamColours}
              showOnlyPlayer={true}
              biggestFontSize={biggestFontSize}
            />
          )}
          {action.type === "score" && scoringPlayer && (
            <WkCommentaryPlayer
              player={scoringPlayer}
              teams={teams}
              showInputControls={false}
              handleSetActivePlayer={null}
              showFullScreen={false}
              commentaryData={commentaryData}
              handleShowPlayer={null}
              showTeamColours={showTeamColours}
              showOnlyPlayer={true}
              biggestFontSize={biggestFontSize}
            />
          )}
          {action.type === "substitution" && subOutPlayer && (
            <WkCommentaryPlayer
              player={subOutPlayer}
              teams={teams}
              showInputControls={false}
              handleSetActivePlayer={null}
              showFullScreen={false}
              commentaryData={commentaryData}
              handleShowPlayer={null}
              showTeamColours={showTeamColours}
              showOnlyPlayer={true}
              biggestFontSize={biggestFontSize}
            />
          )}
        </InnerAction>
        <InlineFactoidsWrapper>
          {scoringPlayer &&
            factoids.map((factoid) => {
              return (
                <FactoidText key={`${factoid.factoidId}-${factoid.playerType}`}>
                  {factoid.text}
                </FactoidText>
              );
            })}
        </InlineFactoidsWrapper>
      </Row>
      {action.type === "substitution" && subInPlayer && (
        <Row>
          <ActionTypeSection>
            <ActionTypeLabel>In:</ActionTypeLabel>
          </ActionTypeSection>
          <InnerAction>
            <WkCommentaryPlayer
              player={subInPlayer}
              teams={teams}
              showInputControls={false}
              handleSetActivePlayer={null}
              showFullScreen={false}
              commentaryData={commentaryData}
              handleShowPlayer={null}
              showTeamColours={showTeamColours}
              showOnlyPlayer={true}
              biggestFontSize={25}
            />
          </InnerAction>
        </Row>
      )}
    </Container>
  );
};

export default CommentaryNotificationElement;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const FactoidText = styled.div`
  display: flex;
  padding: 0 5px;
  text-transform: uppercase;
  text-align: center;
  justify-content: center;
  width: 200px;
`;

const InlineFactoidsWrapper = styled.div`
  display: none;
  align-items: center;
  margin: 0 5px 0 auto;
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

const ActionTypeSection = styled.div`
  display: flex;
  align-items: center;
`;

const InnerAction = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 0;
  width: 100%;
  padding: 5px;
`;

const Row = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
`;

const ActionTypeLabel = styled.div`
  display: flex;
  padding: 5px;
  opacity: 0.9;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  text-transform: uppercase;
  width: 40px;
  @media (${(props) => props.theme.device.tablet}) {
    width: 80px;
  }
`;

const CommentLabel = styled.div`
  display: flex;
  padding: 5px;
  opacity: 0.9;
  width: 100%;
  justify-content: center;
  text-align: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text4}px;
  text-transform: uppercase;
  line-height: 1.1;
`;
