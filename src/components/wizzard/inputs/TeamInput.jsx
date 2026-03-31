import React from "react";
import styled from "styled-components";

import { TeamToken } from "../../common/Tokens";

const TeamInput = ({ team, newAction, match }) => {
  const divisionRoleLabel = team.showDivisionRole
    ? newAction.attackTeam === "home"
      ? team.teamId === match.homeTeamId
        ? "A"
        : "D"
      : team.teamId === match.awayTeamId
      ? "A"
      : "D"
    : null;
  return (
    <Container colour={team.colour} textColour={team.textColour}>
      {divisionRoleLabel && <DivisionRole>{divisionRoleLabel}</DivisionRole>}
      <TeamToken team={team} />
    </Container>
  );
};

export default TeamInput;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 7px;
  background-color: ${(props) => (props.colour ? props.colour : "white")};
  color: ${(props) => (props.textColour ? props.textColour : "black")};
  align-items: center;
  cursor: pointer;
  position: relative;
  justify-content: center;
`;

const DivisionRole = styled.div`
  display: flex;
  height: 50%;
  align-items: center;
`;
