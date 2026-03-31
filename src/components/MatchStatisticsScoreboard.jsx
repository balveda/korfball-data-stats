import React from "react";
import styled from "styled-components";

import SpriteIcon from "./common/SpriteIcon";

const MatchStatsScoreboard = ({ teams, actions }) => {
  const homeScore = actions.reduce((acc, val) => {
    return val.attackTeam === "home" && val.goal ? acc + 1 : acc;
  }, 0);
  const awayScore = actions.reduce((acc, val) => {
    return val.attackTeam === "away" && val.goal ? acc + 1 : acc;
  }, 0);

  return (
    <Container>
      <SideWrapper reverseOnMobile>
        <Number borderLeft>{homeScore}</Number>
        <TeamWrapper>
          <SpriteIcon item={teams[0]} height={34} />
          <TeamName>{teams[0].teamName}</TeamName>
        </TeamWrapper>
      </SideWrapper>
      <SideWrapper>
        <Number borderRight>{awayScore}</Number>
        <TeamWrapperAway>
          <SpriteIcon item={teams[1]} height={34} />
          <TeamName>{teams[1].teamName}</TeamName>
        </TeamWrapperAway>
      </SideWrapper>
    </Container>
  );
};

export default MatchStatsScoreboard;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 22px;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  padding: 10px;
  width: 100%;
  @media (${(props) => props.theme.device.laptop}) {
    flex-direction: row;
    font-size: 34px;
  }
`;

const Number = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 2px 7px;
  margin: 0 5px;
  font-size: 22px;
  @media (${(props) => props.theme.device.laptop}) {
    flex-direction: row;
    font-size: 34px;
  }
`;

const SideWrapper = styled.div`
  display: flex;
  flex-direction: row-reverse;
  align-items: center;
  width: 100%;
  border-radius: 3px;
  justify-content: space-between;
  margin: 3px;
  @media (min-width: 980px) {
    flex-direction: ${(props) =>
      props.reverseOnMobile ? "row-reverse" : "row"};
    width: auto;
  }
`;

const TeamWrapper = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  margin: 5px;
`;

const TeamName = styled.span`
  margin-left: 10px;
  margin-right: 5px;
`;

const TeamWrapperAway = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 3px;
  margin: 5px;
  @media (min-width: 980px) {
    flex-direction: row-reverse;
  }
`;
