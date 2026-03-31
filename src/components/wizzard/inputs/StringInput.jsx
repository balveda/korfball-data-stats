import React from "react";
import styled from "styled-components";

import { TeamToken } from "../../common/Tokens";
import CustomIcon from "../../common/CustomIcon";

const StringInput = ({ dataInputOption, teams, newAction, localData }) => {
  const team = teams.find((team) => {
    return (
      newAction.cardTeamId === team.teamId ||
      newAction.substitutionTeamId === team.teamId ||
      (dataInputOption.input === "shotOutcome" &&
        team.teamId === newAction.attackTeamId) ||
      (dataInputOption.input === "shotPossession" &&
        dataInputOption.key === "retained" &&
        team.teamId === newAction.attackTeamId) ||
      (dataInputOption.input === "shotPossession" &&
        dataInputOption.key === "lost" &&
        team.teamId === newAction.defenceTeamId)
    );
  });

  if (dataInputOption.optionString === "referee") {
    dataInputOption.iconType = "whistle";
  }

  if (team) {
    return (
      <Container colour={team.colour} textColour={team.textColour}>
        <TopSection>
          <TeamToken team={team} />
        </TopSection>
        {dataInputOption.iconType && (
          <CustomIcon
            iconType={dataInputOption.iconType}
            size={24}
            fill={team.textColour}
            stroke={team.textColour}
          />
        )}
        <BottomSection>
          <OptionString>{dataInputOption.optionString}</OptionString>
        </BottomSection>
      </Container>
    );
  }

  return (
    <Container
      colour={localData.inputsBackgroundColour}
      textColour={localData.inputsTextColour}
    >
      <TopSection>
        {dataInputOption.input === "whistleType" && (
          <CustomIcon
            iconType="whistle"
            size={24}
            fill={localData.inputsTextColour}
          />
        )}
      </TopSection>
      {dataInputOption.iconType && (
        <CustomIcon
          iconType={dataInputOption.iconType}
          size={24}
          fill={localData.inputsTextColour}
        />
      )}

      {/* fill={action.shotOutcome === "hit" ? "yellow" : "#fff"} */}
      <BottomSection>
        <OptionString>{dataInputOption.optionString}</OptionString>
      </BottomSection>
    </Container>
  );
};

export default StringInput;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 7px;
  background-color: ${(props) => (props.colour ? props.colour : "gray")};
  color: ${(props) => (props.textColour ? props.textColour : "white")};
  align-items: center;
  cursor: pointer;
  justify-content: center;
  align-items: center;
`;

const OptionString = styled.div`
  display: flex;
  margin: auto;
  text-transform: uppercase;
  height: 50%;
`;

const TopSection = styled.div`
  display: flex;
  height: 50%;
  align-items: center;
`;
const BottomSection = styled.div`
  display: flex;
  height: 50%;
  align-items: center;
`;
