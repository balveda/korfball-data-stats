import React from "react";
import styled from "styled-components";
import { nanoid } from "nanoid";

import { useUiState } from "../../context/UiContext";

import { ArrowCircleUp } from "@styled-icons/material/ArrowCircleUp";
import { ArrowCircleDown } from "@styled-icons/material/ArrowCircleDown";

import SpriteIcon from "./../common/SpriteIcon";
import IconWrapper from "../common/IconWrapper";

import {
  ADD_TEAM_GOAL,
  DELETE_TEAM_GOAL,
} from "../../hooks/commentary/commentaryDataTypes";

const ManualCommentaryScoreboard = ({
  teams,
  match,
  attackTeamId,
  matchType,
  processTeamGoalUpDown,
  showInputControls,
  handleShowTeam,
}) => {
  const uiState = useUiState();
  const styleObject = uiState.commentaryStyles[0];
  return (
    <Container>
      {teams.map((team) => {
        const showRightSide = team.teamId === teams[1].teamId;
        return (
          <Section key={team.teamId} showRightSide={showRightSide}>
            <TeamAndScoreWrapper
              backgroundColour={team[styleObject.teamBackground]}
              textColour={team[styleObject.teamText]}
              align={showRightSide ? "left" : "right"}
              showRightSide={showRightSide}
              active={team.teamId === attackTeamId}
            >
              <TeamWrapper
                align={showRightSide ? "left" : "right"}
                showRightSide={showRightSide}
              >
                <SpriteIcon item={team} height={22} />
                <TeamName
                  colour={team.colour}
                  textColour={team.textColour}
                  onClick={() => handleShowTeam({ teamId: team.teamId })}
                  align={showRightSide ? "right" : "left"}
                >
                  <span>{team.teamName.replace("Korfball Club", "")}</span>
                </TeamName>
              </TeamWrapper>
              <Number>{match && team.score ? team.score : 0}</Number>
            </TeamAndScoreWrapper>
            {matchType === "manual" && !showInputControls && (
              <AdjustWrapper reverse={team.teamId === teams[1].teamId}>
                <UpScoreIcon
                  onClick={() =>
                    processTeamGoalUpDown({
                      actionType: ADD_TEAM_GOAL,
                      teamId: team.teamId,
                      actionId: nanoid(),
                    })
                  }
                />
                <DownScoreWrapper
                  active={team.score > 0}
                  onClick={() =>
                    processTeamGoalUpDown({
                      actionType: DELETE_TEAM_GOAL,
                      teamId: team.teamId,
                      actionId: nanoid(),
                    })
                  }
                >
                  <ArrowCircleDown />
                </DownScoreWrapper>
              </AdjustWrapper>
            )}
          </Section>
        );
      })}
    </Container>
  );
};

export default ManualCommentaryScoreboard;

const Container = styled.div`
  display: flex;
  font-size: ${(props) => props.theme.commentary.fontSizes.text5}px;
  margin: 0;
  width: 100%;
  radius: 5px;
  padding: 10px 10px 0 10px;
  position: relative;
  margin-bottom: 10px;
  flex-direction: column;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
  }
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 0 5px;
  align-items: flex-start;
  user-select: none;
  width: 50%;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: "row";
    align-items: flex-end;
  }
`;

const TeamAndScoreWrapper = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  color: ${(props) => props.theme.colours.mainColour};
  padding: 5px;
  cursor: ${(props) => (!props.active ? "pointer" : "default")};
  flex-direction: "row";
  justify-content: space-between;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: ${(props) => (props.showRightSide ? "row-reverse" : "row")};
    margin-left: ${(props) => (props.align === "right" ? "auto" : "5px")};
    margin-right: ${(props) => (props.align === "left" ? "auto" : "5px")};
  }
`;

const TeamWrapper = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  flex-direction: "row";
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: ${(props) => (props.showRightSide ? "row-reverse" : "row")};
  }
  overflow: hidden;
`;
const TeamName = styled.div`
  display: flex;
  flex-direction: column;
  padding: 2px;
  margin: 2px 5px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text1}px;
  cursor: pointer;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  text-align: ${(props) => props.align};
`;

const Number = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0px 5px;
  border-left: ${(props) =>
    props.borderLeft ? `1px solid ${props.theme.colours.blackOpacity60}` : ""};
  font-size: ${(props) => props.theme.commentary.fontSizes.text1}px;
  margin-left: auto;
  @media (${(props) => props.theme.device.tablet}) {
    margin-left: 5px;
  }
`;

const AdjustWrapper = styled.div`
  display: flex;
  flex-direction: ${(props) => (props.reverse ? "row-reverse" : "row")};
`;

const UpScoreIcon = styled(ArrowCircleUp)`
  cursor: pointer;
  align-item: left;
  height: 36px;
  margin-top: 5px;
  opacity: 0.8;
  width: 50px;
  height: 50px;
  &:hover {
    opacity: 1;
  }
`;

const DownScoreWrapper = styled(IconWrapper)`
  cursor: ${(props) => (props.active ? "pointer" : "default")};
  align-item: left;
  height: 36px;
  margin-top: 20px;
  opacity: ${(props) => (props.active ? 0.8 : 0)};
  width: 32px;
  height: 32px;
  &:hover {
    opacity: ${(props) => (props.active ? 1 : 0)};
  }
`;
