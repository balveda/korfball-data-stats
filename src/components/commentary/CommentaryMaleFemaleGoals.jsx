import React from "react";
import styled from "styled-components";

import SpriteIcon from "components/common/SpriteIcon";

const percentage0 = (d) => (!isNaN(d) ? `${parseInt(d * 100, 10)}%` : "-");

const TeamToken = ({ team, height = null, showFullName = false }) => {
  if (!team) return null;
  return (
    <TeamWrapper>
      <SpriteIcon item={team} height={height ? height : 16} />
      <TeamName colour={team.colour} textColour={team.textColour}>
        {showFullName
          ? team.teamName
          : team.teamNameShort
          ? team.teamNameShort
          : team.teamName}
      </TeamName>
    </TeamWrapper>
  );
};

const CommentaryMaleFemaleGoals = ({
  teams: rawTeams,
  dashboardElement,
  actions,
  players,
}) => {
  const teams = dashboardElement.functions.getMaleFemaleGoalsData({
    teams: rawTeams,
    actions,
    players,
  });

  return (
    <Container>
      {teams.map((team) => {
        return (
          <TeamSection key={team.teamId}>
            <TeamRow accent>
              <LeftDiv>
                <TeamToken team={team} showFullName={true} />
              </LeftDiv>
              <RightDiv>
                <TextDiv>Male</TextDiv>
                <StatDiv>{`${team.maleGoals}${
                  team.maleGoals
                    ? ` / ${percentage0(
                        team.maleGoals / (team.maleGoals + team.femaleGoals)
                      )}`
                    : ``
                }`}</StatDiv>
              </RightDiv>
            </TeamRow>

            <TeamRow>
              <LeftDiv>
                <TeamToken team={team} showFullName={true} />
              </LeftDiv>
              <RightDiv>
                <TextDiv>Female</TextDiv>
                <StatDiv>{`${team.femaleGoals}${
                  team.femaleGoals
                    ? ` / ${percentage0(
                        team.femaleGoals / (team.maleGoals + team.femaleGoals)
                      )}`
                    : ``
                }`}</StatDiv>
              </RightDiv>
            </TeamRow>
          </TeamSection>
        );
      })}
    </Container>
  );
};

export default CommentaryMaleFemaleGoals;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 5px 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  @media (${(props) => props.theme.device.tablet}) {
    font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
    flex-direction: row;
  }
`;

const TeamWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  user-select: none;
  overflow: hidden;
`;

const TeamName = styled.div`
  display: flex;
  padding: 0 2px;
  margin: 2px 2px 2px 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
`;

const TeamRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 5px;
  align-items: center;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
`;

const TeamSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 5px;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: column;
    width: 50%;
  }
`;

const LeftDiv = styled.div`
  display: flex;
`;

const RightDiv = styled.div`
  display: flex;
  margin-left: 5px;
  width: 100%;
`;

const StatDiv = styled.div`
  display: flex;
  justify-content: right;
  font-size: ${(props) => props.theme.commentary.fontSizes.text88}px;
  margin-left: 5px;
`;

const TextDiv = styled.div`
  display: flex;
  text-transform: uppercase;
  font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
  margin-right: auto;
`;
