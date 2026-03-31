import React from "react";
import styled from "styled-components";

import { TeamToken } from "../../common/Tokens";

const DivisionInput = ({ dataInputOption, teams }) => {
  const team = teams.find((t) => t.teamId === dataInputOption.teamId);
  return (
    <Container colour={team.colour} textColour={team.textColour}>
      <TeamToken team={team} />
      <Text>attack division</Text>
      <PlayerNumbers>
        {dataInputOption.playerNumbers.map((number, index) => {
          return (
            <PlayerNumber key={`${number}-${index}`}>{number}</PlayerNumber>
          );
        })}
      </PlayerNumbers>
    </Container>
  );
};

export default DivisionInput;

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

const PlayerNumbers = styled.div`
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  justify-content: center;
  align-items: center;
`;
const PlayerNumber = styled.div`
  display: flex;
  width: 50%;
  font-size: 22px;
  align-items: center;
  justify-content: center;
`;

const Text = styled.div`
  display: flex;
  margin: auto;
`;
