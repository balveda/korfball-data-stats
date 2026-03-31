import React, { useState } from "react";
import styled from "styled-components";

import TeamColorPicker from "./common/TeamColorPicker";

import SpriteIcon from "./common/SpriteIcon";

const ConfigTeamColours = ({ teams, handleSaveTeam }) => {
  const [colorPickerState, setColorPickerState] = useState({
    colorPickerTeamId: null,
    currentColorType: null,
    displayColorPick: false,
  });

  if (!teams) return null;
  const colorPickerTeam = teams.find(
    (t) => t.teamId === colorPickerState.colorPickerTeamId
  );

  const openColorPicker = (team, colorType) => {
    setColorPickerState({
      colorPickerTeamId: team.teamId,
      currentColorType: colorType,
      displayColorPick: true,
    });
  };

  const handleChangeColour = (color) => {
    const updateTeam = teams.find(
      (t) => t.teamId === colorPickerState.colorPickerTeamId
    );
    if (updateTeam) {
      handleSaveTeam({
        ...updateTeam,
        [colorPickerState.currentColorType]: color.hex,
      });
    }
  };

  const closeColorPicker = () => {
    setColorPickerState({
      colorPickerTeamId: null,
      currentColorType: null,
      displayColorPick: false,
    });
  };

  const handleNextColorTarget = () => {
    const { colorPickerTeamId } = colorPickerState;
    if (colorPickerState.currentColorType === "colour") {
      setColorPickerState({
        colorPickerTeamId: colorPickerTeamId,
        currentColorType: "textColour",
        displayColorPick: true,
      });
    } else {
      const otherTeam = teams.find((t) => t.teamId !== colorPickerTeamId);
      setColorPickerState({
        colorPickerTeamId: otherTeam.teamId,
        currentColorType: "colour",
        displayColorPick: true,
      });
    }
  };

  const handlePreviousColorTarget = () => {
    const { colorPickerTeamId } = colorPickerState;
    if (colorPickerState.currentColorType === "textColour") {
      setColorPickerState({
        colorPickerTeamId: colorPickerTeamId,
        currentColorType: "colour",
        displayColorPick: true,
      });
    } else {
      const otherTeam = teams.find((t) => t.teamId !== colorPickerTeamId);
      setColorPickerState({
        colorPickerTeamId: otherTeam.teamId,
        currentColorType: "textColour",
        displayColorPick: true,
      });
    }
  };

  return (
    <Container>
      {teams.map((team) => {
        return (
          <Section key={team.teamId}>
            <TeamWrapper colour={team.colour} textColour={team.textColour}>
              <SpriteIcon item={team} height={16} />
              <TeamName colour={team.colour} textColour={team.textColour}>
                {team.teamNameShort ? team.teamNameShort : team.teamName}
              </TeamName>
            </TeamWrapper>
            <ColourTagSection>
              <ColourTag
                colour={team.colour}
                onClick={() => openColorPicker(team, "colour")}
              />
            </ColourTagSection>
            <ColourTagSection>
              <ColourTag
                colour={team.textColour}
                onClick={() => openColorPicker(team, "textColour")}
              />
            </ColourTagSection>
          </Section>
        );
      })}
      {colorPickerTeam && (
        <ColorPickerContainer>
          <CoverClickDiv onClick={closeColorPicker} />
          <PickerWrapper>
            <TeamColorPicker
              team={colorPickerTeam}
              handleChangeColour={handleChangeColour}
              colorType={colorPickerState.currentColorType}
              closeColorPicker={closeColorPicker}
              handleNextColorTarget={handleNextColorTarget}
              handlePreviousColorTarget={handlePreviousColorTarget}
            />
          </PickerWrapper>
        </ColorPickerContainer>
      )}
    </Container>
  );
};

export default ConfigTeamColours;

const Container = styled.div`
  display: flex;
  margin: 0 5px 6px 5px;
  border-radius: 5px;
  width: 100%;
`;

const CoverClickDiv = styled.div`
  position: fixed;
  top: 0px;
  right: 0px;
  bottom: 0px;
  left: 0px;
  z-index: 1000;
`;

const TeamName = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  padding: 2px;
  margin: 2px 5px;
  white-space: nowrap;
`;

const ColorPickerContainer = styled.div`
  position: absolute;
  top: 100px;
  left: 100px;
`;

const Section = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 5px 5px;
`;

const TeamWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  color: ${(props) => props.textColour};
  background-color: ${(props) => props.colour};
  border-radius: 5px;
  padding: 0 5px;
  width: 78px;
  font-size: 14px;
`;

const PickerWrapper = styled.div`
  position: absolute;
  z-index: 3000;
`;

const ColourTag = styled.div`
  width: 32px;
  height: 32px;
  margin-left: 10px;
  background-color: ${(props) => props.colour};
  border-radius: 5px;
  cursor: pointer;
`;

const ColourTagSection = styled.div`
  display: flex;
  flex-direction: row;
`;
