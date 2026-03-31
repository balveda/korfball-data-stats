import React from "react";
import styled from "styled-components";

import SpriteIcon from "./common/SpriteIcon";

const TeamsWorldRanking = ({ teams }) => {
  return (
    <Container>
      <TeamsSection>
        {teams.map((team, index) => {
          return (
            <TeamSection key={team.teamId} accent={index === 0}>
              <TeamRow>
                <SpriteIcon item={team} height={16} />
                <TeamName left>{team.teamName}</TeamName>
                <StatDiv>{team.ranking2024}</StatDiv>
              </TeamRow>
            </TeamSection>
          );
        })}
      </TeamsSection>
    </Container>
  );
};

export default TeamsWorldRanking;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: 0 auto;
  @media (${(props) => props.theme.device.tablet}) {
    width: 70%;
  }
`;

const TeamSection = styled.div`
  display: flex;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 5px 5px;
  align-items: center;
  min-height: 60px;
`;

const TeamsSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const TeamRow = styled.div`
  display: flex;
  background-color: ${(props) =>
    props.stripe
      ? props.theme.colours.rowBackgroundStripe
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 5px;
  align-items: center;
  min-height: 60px;
`;

const TeamName = styled.div`
  display: flex;
  width: 100%;
  justify-content: ${(props) => (props.left ? "flex-start" : "flex-end")};
  margin-left: ${(props) => (props.left ? "auto" : "5px")};
  padding: 5px;
  font-size: 20px;
  margin-left: 5px;
`;

const StatDiv = styled.div`
  display: flex;
  width: 120px;
  text-transform: uppercase;
  font-size: 20px;
  padding-right: 10px;
  justify-content: flex-end;
`;
