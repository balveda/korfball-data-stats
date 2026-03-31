import React from "react";
import styled from "styled-components";

import CustomScrollContainer from "../common/CustomScrollContainer";

import DivisionHeader from "../DivisionHeader";
import PlayerCards from "./PlayerCards";

const DivisionsPlayers = ({
  basePlayers,
  divisions,
  teams,
  currentAction,
  actions,
}) => {
  return (
    <Container>
      {divisions && (
        <CustomScrollContainer>
          {divisions.map((division) => {
            return (
              <DivisionSection key={division.divisionLabel}>
                <DivisionHeader division={division} teams={teams} />
                <PlayerCards
                  basePlayers={basePlayers}
                  actions={actions}
                  division={division}
                  teams={teams}
                  currentAction={currentAction}
                />
              </DivisionSection>
            );
          })}
        </CustomScrollContainer>
      )}
    </Container>
  );
};

export default DivisionsPlayers;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 14px;
  width: 100%;
  height: 100%;
`;

const DivisionSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;
