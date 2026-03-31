import React from "react";
import styled from "styled-components";

import CustomIcon from "../../components/common/CustomIcon";
import { TeamToken } from "../../components/common/Tokens";

const LiveCaptureInput = ({
  option,
  teams,
  newWizzardAction,
  defaultColours,
  verticalLayout,
  showTeamColours,
}) => {
  if (!newWizzardAction) return null;
  const inputTeam = option.teamId
    ? teams.find((t) => t.teamId === option.teamId)
    : option.inputTeamKey
    ? typeof option.inputTeamKey === "string"
      ? teams.find((t) => t.teamId === newWizzardAction[option.inputTeamKey])
      : teams.find(
          (t) =>
            t.teamId ===
            option.inputTeamKey.getTeamId({ action: newWizzardAction, teams })
        )
    : null;

  const inputColours =
    option.valueField === "cardType"
      ? { colour: option.option, textColour: "black" }
      : inputTeam
      ? showTeamColours
        ? { colour: inputTeam.colour, textColour: inputTeam.textColour }
        : { colour: null, textColour: null }
      : defaultColours;

  const showRequestText =
    option.requestText &&
    !["whistleType", "cardType"].includes(option.valueField) &&
    (!option.options || option.options?.length === 0);

  const inputLabel = option.inputObject
    ? option.inputObject.inputLabel
    : option.inputLabel;

  const showInputLabel =
    inputLabel &&
    option.valueField !== "cardType" &&
    !option.player &&
    !option.teamId;

  const showOptionText = option.valueField === "cardType" && !option.player;
  return (
    <Container
      colour={inputColours.colour}
      textColour={inputColours.textColour}
      borderColour={inputColours.borderColour}
      verticalLayout={verticalLayout}
    >
      <InputSection verticalLayout={verticalLayout} moveToTop={option.player}>
        {option.iconType && (
          <InputIcon
            iconType={option.iconType}
            size={20}
            fill={inputColours.textColour ? inputColours.textColour : "white"}
            stroke={inputColours.colour ? inputColours.colour : "white"}
          />
        )}
        {showRequestText && (
          <InputLabel uppercase>{option.requestText}</InputLabel>
        )}
        {showOptionText && <InputLabel uppercase>{option.option}</InputLabel>}
        {showInputLabel && <InputLabel uppercase>{inputLabel}</InputLabel>}
        <TeamToken team={inputTeam} showFullName={true} />
        {option.player && (
          <PlayerSection>
            {!!option.player.shirtNumber && (
              <ShirtNumber>{option.player.shirtNumber}</ShirtNumber>
            )}
            <PlayerName>{option.player.playerName}</PlayerName>
          </PlayerSection>
        )}
      </InputSection>
    </Container>
  );
};

export default LiveCaptureInput;

const Container = styled.div`
  display: flex;
  flex-direction: ${(props) =>
    props.verticalLayout ? "row-reverse" : "column"};
  width: 100%;
  border-radius: 7px;
  background-color: ${(props) =>
    props.colour ? props.colour : props.theme.colours.buttonBackground};
  color: ${(props) =>
    props.textColour ? props.textColour : props.theme.colours.mainColour};
  align-items: center;
  cursor: pointer;
  justify-content: space-around;
  padding: 10px 20px;
  position: relative;
  flex: 1;
  flex-grow: 1;
  height: 100%;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  border: ${(props) => `1px solid ${props.theme.colours.whiteOpacity20}`};
`;

const ShirtNumber = styled.div`
  display: flex;
  justify-content: center;
  margin-left: 5px;
`;

const PlayerName = styled.div`
  display: flex;
  margin: 0 5px;
  width: 100%;
  ${"" /* white-space: nowrap; */}
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
  text-align: center;
`;

const InputIcon = styled(CustomIcon)`
  display: flex;
  margin: 1px;
  height: 40px;
  width: 40px;
  margin: 0 5px;
`;

const PlayerSection = styled.div`
  display: flex;
  flex-direction: ${(props) => (props.verticalLayout ? "row" : "column")};
  align-items: center;
  overflow: hidden;
`;

const InputSection = styled.div`
  display: flex;
  flex-direction: ${(props) => (props.verticalLayout ? "row" : "column")};
  align-items: center;
  overflow: hidden;
  margin-bottom: ${(props) => (props.moveToTop ? "auto" : null)};
`;

const InputLabel = styled.div`
  display: flex;
  flex-direction: column;
  padding: 3px;
  width: 100%;
  text-align: center;
  user-select: none;
  line-height: 1.2;
  ${"" /* white-space: nowrap; */}
  margin: 0 5px;
  text-transform: ${(props) => (props.uppercase ? "uppercase" : null)};
`;
