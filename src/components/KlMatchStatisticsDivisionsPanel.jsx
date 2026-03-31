import React from "react";
import styled from "styled-components";

import KlDivisionPlayers from "./KlDivisionPlayers";

import { DivisionToken } from "./common/Tokens";
import { labelFormats } from "utils/formatText";

const KlMatchStatisticsDivisionsPanel = ({
  basePlayers,
  teams,
  actions,
  divisions,
  allActions,
  linkPlayers,
}) => {
  const players = JSON.parse(JSON.stringify(basePlayers));

  return (
    <Container>
      <MainBody>
        {divisions.map((division) => {
          const { goals, shotGoalRatio, timeInAttack, numberOfAttacks, shots } =
            division;
          return (
            <DivisionWrapper key={division.divisionLabel}>
              <InnerDivision>
                <Row>
                  <DivisionToken
                    team={teams.find((t) => t.teamId === division.teamId)}
                    logoHeight={24}
                  />
                  <StatText>{`${goals} GOAL${
                    goals !== 1 ? "S" : ""
                  } ${labelFormats.percentage0(shotGoalRatio)}`}</StatText>
                  {numberOfAttacks > 0 && (
                    <StatText>{`${labelFormats.round1(
                      shots / numberOfAttacks
                    )} shots & ${labelFormats.round0s(
                      timeInAttack / numberOfAttacks
                    )} / ATTACK`}</StatText>
                  )}
                </Row>
                <KlDivisionPlayers
                  division={division}
                  teams={teams}
                  players={players}
                  actions={actions}
                  allActions={allActions}
                  linkPlayers={linkPlayers}
                />
              </InnerDivision>
            </DivisionWrapper>
          );
        })}
      </MainBody>
    </Container>
  );
};

export default KlMatchStatisticsDivisionsPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 14px;
  width: 100%;
`;

const DivisionWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 5px;
  @media (${(props) => props.theme.device.tablet}) {
    width: 50%;
  }
`;

const StatText = styled.div`
  display: flex;
  font-size: 14px;
  opacity: 0.8;
  padding: 0 7px;
`;

const InnerDivision = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity10};
`;

const Row = styled.div`
  display: flex;
  width: 100%;
  padding: 10px;
  min-height: 50px;
  align-items: center;
  justify-content: space-between;
  border-bottom: ${(props) =>
    `1px solid ${props.theme.colours.whiteOpacity10}`};
  font-size: 18px;
`;

const MainBody = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  flex-wrap: wrap;
  @media (${(props) => props.theme.device.tablet}) {
   flex-direction: row
`;
