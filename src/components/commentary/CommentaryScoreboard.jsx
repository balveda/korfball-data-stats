import React from "react";
import styled from "styled-components";

import { useUiState } from "../../context/UiContext";

import SpriteIcon from "./../common/SpriteIcon";

const CommentaryScoreboard = ({
  teams,
  match,
  attackTeamId,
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
          </Section>
        );
      })}
    </Container>
  );
};

export default CommentaryScoreboard;

const Container = styled.div`
  display: flex;
  font-size: ${(props) => props.theme.commentary.fontSizes.text5}px;
  margin: 0;
  width: 100%;
  radius: 5px;
  padding: 10px 0 0 10px;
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
  width: 100%;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: "row";
    align-items: flex-end;
    width: 50%;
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
`;

const TeamName = styled.div`
  display: flex;
  flex-direction: column;
  padding: 2px;
  margin: 2px 5px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text1}px;
  cursor: pointer;
  white-space: nowrap;
  text-wrap: nowrap;
  text-overflow: ellipsis;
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
