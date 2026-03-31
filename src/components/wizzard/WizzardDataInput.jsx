import React from "react";
import styled from "styled-components";

import PlayerInput from "./inputs/PlayerInput";
import TeamInput from "./inputs/TeamInput";
import StringInput from "./inputs/StringInput";
import DivisionInput from "./inputs/DivisionInput";

const WizzardDataInput = ({
  dataInputOption,
  teams,
  match,
  newAction,
  localData,
}) => {
  return (
    <Container>
      {dataInputOption.inputType === "player" && (
        <PlayerInput player={dataInputOption} teams={teams} />
      )}
      {dataInputOption.inputType === "string" && (
        <StringInput
          dataInputOption={dataInputOption}
          newAction={newAction}
          teams={teams}
          localData={localData}
        />
      )}
      {dataInputOption.inputType === "team" && (
        <TeamInput team={dataInputOption} newAction={newAction} match={match} />
      )}
      {dataInputOption.inputType === "division" && (
        <DivisionInput dataInputOption={dataInputOption} teams={teams} />
      )}
    </Container>
  );
};

export default WizzardDataInput;

const Container = styled.div`
  display: flex;
  width: 100%;
  height: 100%;
  user-select: none;
`;
