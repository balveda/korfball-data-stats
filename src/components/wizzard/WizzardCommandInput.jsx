import React from "react";
import styled from "styled-components";

import CustomIcon from "../common/CustomIcon";
import { TeamToken } from "../common/Tokens";

const WizzardCommandInput = ({ command, teams, action, localData }) => {
  const inputTeam = command.inputTeamKey
    ? typeof command.inputTeamKey === "string"
      ? teams.find((t) => t.teamId === action[command.inputTeamKey])
      : teams.find(
          (t) => t.teamId === command.inputTeamKey.getTeamId({ action, teams })
        )
    : null;
  const inputColours = command.colours
    ? command.colours.getColours({ action, teams })
    : {
        colour: localData.inputsBackgroundColour,
        textColour: localData.inputsTextColour,
      };

  return (
    <Container
      colour={inputColours.colour}
      textColour={inputColours.textColour}
      borderColour={inputColours.borderColour}
    >
      {(inputTeam || command.iconType) && (
        <TopSection>
          {inputTeam && <TeamToken team={inputTeam} />}
          {command.iconType && (
            <InputIcon
              iconType={command.iconType}
              size={24}
              fill={inputColours.textColour}
              stroke={inputColours.colour}
            />
          )}
        </TopSection>
      )}
      <LabelSection>
        {command.inlineIconType && (
          <InputIcon
            iconType={command.inlineIconType}
            size={24}
            fill={inputColours.textColour}
            stroke={inputColours.colour}
          />
        )}
        <InputLabel>{command.inputLabel}</InputLabel>
      </LabelSection>
    </Container>
  );
};

export default WizzardCommandInput;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 7px;
  background-color: ${(props) => (props.colour ? props.colour : "white")};
  color: ${(props) => (props.textColour ? props.textColour : "black")};
  align-items: center;
  cursor: pointer;
`;

const InputIcon = styled(CustomIcon)`
  display: flex;
  margin: 1px;
`;

const TopSection = styled.div`
  display: flex;
  align-items: center;
  flex: 1;
`;

const LabelSection = styled.div`
  display: flex;
  align-items: center;
  flex: 1;
  font-size: ${(props) => props.theme.wizzard.commandLabelFontSize}px;
  padding: 0 5px;
`;

const InputLabel = styled.div`
  display: flex;
  flex-direction: column;
  padding: 3px;
  width: 100%;
  text-align: center;
  user-select: none;
  line-height: 1.2;
`;
