import React from "react";
import styled from "styled-components";
import { TeamToken } from "components/common/Tokens";

const percentage0 = (d) => (!isNaN(d) ? `${parseInt(d * 100, 10)}%` : "-");

import { formatPlayerPitchTime } from "../../utils/formatText";

const CommentaryDivisionGoals = ({
  teams: rawTeams,
  dashboardElement,
  actions,
  players,
}) => {
  // not in use - replaced with CommentaryDashboardDivisions
  const teams = dashboardElement.functions.getDivisionGoalsAndMatchTime({
    teams: rawTeams,
    actions,
    players,
  });
  return (
    <Container>
      <TopRow>
        <RightDiv>
          <LabelDiv>1st attack</LabelDiv>
          <LabelDiv>1st defence</LabelDiv>
        </RightDiv>
      </TopRow>
      {teams.map((team) => {
        return (
          <TeamSection key={team.teamId}>
            <TeamTopRow>
              <RightDiv>
                <LabelDiv>1st attack</LabelDiv>
                <LabelDiv>1st defence</LabelDiv>
              </RightDiv>
            </TeamTopRow>
            <TeamRow accent>
              <LeftDiv>
                <TeamToken team={team} showFullName={true} fontSize={20} />
              </LeftDiv>
              <RightDiv>
                <TextDiv>Goals</TextDiv>
                <StatDiv>{`${team.firstAttackGoals}/${percentage0(
                  team.firstAttackGoals /
                    (team.firstAttackGoals + team.firstDefenceGoals)
                )}`}</StatDiv>{" "}
                <StatDiv>{`${team.firstDefenceGoals}/${percentage0(
                  team.firstDefenceGoals /
                    (team.firstAttackGoals + team.firstDefenceGoals)
                )}`}</StatDiv>
              </RightDiv>
            </TeamRow>
            <TeamRow accent>
              <RightDiv>
                <TextDiv>Time in attack</TextDiv>
                <StatDiv>
                  {formatPlayerPitchTime(team.firstAttackMatchTime)}
                </StatDiv>
                <StatDiv>
                  {formatPlayerPitchTime(team.firstDefenceMatchTime)}
                </StatDiv>
              </RightDiv>
            </TeamRow>
          </TeamSection>
        );
      })}
    </Container>
  );
};

export default CommentaryDivisionGoals;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: column;
  }
`;

const TeamTopRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 5px;
  @media (${(props) => props.theme.device.tablet}) {
    display: none;
  }
`;

const TeamRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 5px;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
`;

const TeamSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 5px;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: column;
  }
`;

const TopRow = styled.div`
  display: none;
  flex-direction: row;
  width: 100%;
  padding: 5px;
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

const LeftDiv = styled.div`
  display: flex;
`;

const RightDiv = styled.div`
  display: flex;
  margin-left: auto;
`;

const LabelDiv = styled.div`
  display: flex;
  width: 120px;
  justify-content: right;
  text-transform: uppercase;
`;

const StatDiv = styled.div`
  display: flex;
  width: 120px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  justify-content: right;
`;

const TextDiv = styled.div`
  display: flex;
  text-transform: uppercase;
`;
