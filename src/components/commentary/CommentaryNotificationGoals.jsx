import React, { useState } from "react";
import styled from "styled-components";

import { KeyboardArrowUp as LessIcon } from "@styled-icons/material/KeyboardArrowUp";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";

import WkCommentaryPlayer from "./WkCommentaryPlayer";
import CommentaryActionFactoidsList from "./CommentaryActionFactoidsList";
import CommentaryNotificationScoreboard from "./CommentaryNotificationScoreboard";

import { getFactoids } from "utils/createCommentaryFunctions";

const CommentaryNotificationGoals = ({
  actions,
  teams,
  players,
  match,
  commentaryData,
  displayMatchPeriod,
  matchPeriodObjects,
}) => {
  const [openActionIds, setOpenActionIds] = useState([]);

  const lastAction = actions[actions.length - 1];
  if (!lastAction) return null;
  const { showTeamColours } = commentaryData;

  const handleClickAction = ({ action, selected }) => {
    if (!selected && openActionIds.includes(action.wkActionIndex)) {
      setOpenActionIds(openActionIds.filter((o) => o !== action.wkActionIndex));
    } else {
      setOpenActionIds([...openActionIds, action.wkActionIndex]);
    }
  };

  const goalActions = actions
    .filter((a) =>
      displayMatchPeriod
        ? a.matchPeriod === displayMatchPeriod
        : a.matchPeriod === lastAction.matchPeriod
    )
    .filter((a) => a.type === "score");

  return (
    <Container>
      {goalActions
        .sort((a, b) => (b.wkActionIndex > a.wkActionIndex ? -1 : 1))
        .map((action) => {
          const factoids = getFactoids({
            actions,
            action,
            players,
            teams,
            match,
          });
          const scoreFactoid = factoids.find(
            (f) => f.factoidId === "currentScore"
          );

          return (
            <GoalAndFactoidsWrapper key={action.wkActionIndex}>
              <Row
                onClick={() =>
                  handleClickAction({
                    action,
                    selected: !openActionIds.includes(action.wkActionIndex),
                  })
                }
                clickable
              >
                <WkCommentaryPlayer
                  player={players.find((p) => p.playerId === action.playerId)}
                  teams={teams}
                  showInputControls={false}
                  handleSetActivePlayer={null}
                  showFullScreen={false}
                  commentaryData={commentaryData}
                  handleShowPlayer={null}
                  showTeamColours={showTeamColours}
                  showOnlyPlayer={true}
                  biggestFontSize={20}
                />

                {!openActionIds.includes(action.wkActionIndex) &&
                  scoreFactoid && (
                    <ScoreWrapper>
                      {scoreFactoid.text.replaceAll(" ", "")}
                    </ScoreWrapper>
                  )}
                <MoreLessIconWrapper size={34}>
                  {openActionIds.includes(action.wkActionIndex) ? (
                    <LessIcon />
                  ) : (
                    <MoreIcon />
                  )}
                </MoreLessIconWrapper>
              </Row>
              {openActionIds.includes(action.wkActionIndex) && (
                <FactoidsWrapper>
                  <CommentaryNotificationScoreboard
                    actions={actions.filter(
                      (a) => a.wkActionIndex <= action.wkActionIndex
                    )}
                    action={action}
                    teams={teams}
                    commentaryData={commentaryData}
                    match={match}
                    displayMatchPeriod={null}
                    matchPeriodObjects={matchPeriodObjects}
                    showPeriodResults={false}
                  />
                  <CommentaryActionFactoidsList
                    actions={actions}
                    players={players}
                    teams={teams}
                    commentaryData={commentaryData}
                    match={match}
                    displayAction={action}
                  />
                </FactoidsWrapper>
              )}
            </GoalAndFactoidsWrapper>
          );
        })}
    </Container>
  );
};

export default CommentaryNotificationGoals;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  align-items: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text5}px;
  @media (${(props) => props.theme.device.tablet}) {
    font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  }
`;

const Row = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  padding: 3px 0;
  position: relative;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  padding-right: 2px;
`;

const FactoidsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding-top: 10px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
`;

const ScoreWrapper = styled.div`
  display: flex;
  position: absolute;
  top: 5px;
  right: 6px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  @media (${(props) => props.theme.device.tablet}) {
    font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
  }
`;

const GoalAndFactoidsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  &:nth-child(odd) {
    background-color: ${(props) =>
      props.theme.colours.panelRowBackgroundAccent};
  }
`;

const MoreLessIconWrapper = styled.svg`
  display: none;
  color: ${(props) => props.textColour};
  fill: ${(props) => props.colour};
  cursor: ${(props) =>
    props.notClickable ? "default" : props.grabbable ? "grab" : "pointer"};
  height: ${(props) => (props.size ? `${props.size}px` : "14px")};
  width: ${(props) => (props.size ? `${props.size}px` : "14px")};
  margin: 2px;
  margin-left: ${(props) => (props.right ? "auto" : "")};
  padding: 2px;
  opacity: 0.8;
  &:hover {
    opacity: 1;
  }
  position: absolute;
  top: 0;
  right: 4px;
  ${Row}:hover & {
    display: flex;
  }
`;
