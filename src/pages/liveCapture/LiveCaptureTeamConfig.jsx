import React, { useState } from "react";
import styled from "styled-components";
import Switch from "react-switch";

import PanelRow from "../../components/common/PanelRow";

import useKeyboard from "../../hooks/useKeyboard";
import TeamColorPicker from "../../components/common/TeamColorPicker";
import SpriteIcon from "../../components/common/SpriteIcon";

import { SAVE_TEAM_COLOURS } from "../../hooks/liveCapture/useLiveCaptureLocalDataTypes";
import { UPDATE_CONFIG } from "../../hooks/liveCapture/reducers/configsReducerTypes";
import { RESET_WIZZARD } from "../../hooks/liveCapture/useLiveWizzardStateTypes";

const TeamToken = ({ team, showRightSide, logoHeight }) => {
  if (!team) return null;
  return (
    <TeamWrapper
      align={showRightSide ? "left" : "right"}
      showRightSide={showRightSide}
      colour={team.colour}
      textColour={team.textColour}
    >
      <SpriteIcon item={team} height={logoHeight} />
      <TeamName>{team.teamName}</TeamName>
    </TeamWrapper>
  );
};

const LiveCaptureTeamConfig = ({
  matchId,
  configs,
  team,
  dispatchLocalData,
  dispatchWizzardState,
  showTeamColours,
}) => {
  const teamConfigs = configs.filter((t) => t.teamId === team.teamId);
  const [colorPickerState, setColorPickerState] = useState({
    currentColorType: null,
    displayColorPicker: false,
  });

  const onKeyDown = (event) => {
    if (event.code === "Escape") {
      closeColorPicker();
    }
  };

  const openColorPicker = (colorType) => {
    setColorPickerState({
      currentColorType: colorType,
      displayColorPicker: true,
    });
  };

  const handleChangeColour = (color) => {
    dispatchLocalData({
      type: SAVE_TEAM_COLOURS,
      payload: {
        matchId,
        team: { ...team, [colorPickerState.currentColorType]: color.hex },
      },
    });
  };

  const closeColorPicker = () => {
    setColorPickerState({
      colorPickerTeamId: null,
      currentColorType: null,
      displayColorPicker: false,
    });
  };

  useKeyboard(onKeyDown);

  const teamEnabled = configs.reduce(
    (acc, val) =>
      val.configId === `${team.teamRole}Enabled` ? val.active : acc,
    false
  );
  return (
    <Container>
      <ConfigRow>
        <TeamToken team={team} showFullName={true} logoHeight={22} />
        {showTeamColours && (
          <>
            <ColourTagSection>
              <ColourTag
                colour={team.colour}
                onClick={() => openColorPicker("colour")}
              />
            </ColourTagSection>
            <ColourTagSection>
              <ColourTag
                colour={team.textColour}
                onClick={() => openColorPicker("textColour")}
              />
            </ColourTagSection>
          </>
        )}
        <ToggleSwitch
          height={18}
          width={40}
          checkedIcon={false}
          onChange={(newState) => {
            dispatchLocalData({
              type: UPDATE_CONFIG,
              payload: {
                configId: `${team.teamRole}Enabled`,
                active: newState,
                matchId,
              },
            });
            dispatchWizzardState({ type: RESET_WIZZARD });
          }}
          checked={configs.reduce((acc, val) => {
            return !acc && val.configId === `${team.teamRole}Enabled`
              ? val.active
              : acc;
          }, false)}
        />
      </ConfigRow>
      {teamConfigs.map((config, index) => {
        return (
          <ConfigRow
            key={config.configId}
            accent={index % 2 === 0}
            lowOpacity={config.isDisabled || !teamEnabled}
          >
            <Description lowOpacity={!config.active}>
              {config.description}
            </Description>
            <ToggleSwitch
              height={18}
              width={40}
              checkedIcon={false}
              onChange={(newState) =>
                dispatchLocalData({
                  type: UPDATE_CONFIG,
                  payload: {
                    configId: config.configId,
                    active: newState,
                    teamId: team.teamId,
                    matchId,
                  },
                })
              }
              checked={config.active}
            />
          </ConfigRow>
        );
      })}
      {colorPickerState.displayColorPicker && (
        <ColorPickerContainer>
          <CoverClickDiv onClick={closeColorPicker} />
          <PickerWrapper>
            <TeamColorPicker
              team={team}
              handleChangeColour={handleChangeColour}
              colorType={colorPickerState.currentColorType}
              closeColorPicker={closeColorPicker}
            />
          </PickerWrapper>
        </ColorPickerContainer>
      )}
    </Container>
  );
};

export default LiveCaptureTeamConfig;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 18px;
  width: 100%;
  height: 100%;
  margin-top: 5px;
`;

const ConfigRow = styled(PanelRow)`
  opacity: ${(props) => (props.lowOpacity ? 0.3 : 1)};
`;

const TeamWrapper = styled.div`
  display: flex;
  align-items: center;
  flex-direction: ${(props) => (props.showRightSide ? "row-reverse" : "row")};
  color: ${(props) => props.textColour};
  background-color: ${(props) => props.colour};
  border-radius: 5px;
  padding-left: 5px;
`;

const TeamName = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  white-space: nowrap;
  padding: 5px;
`;

const ToggleSwitch = styled(Switch)`
  margin-left: auto;
`;

const Description = styled.div`
  opacity: ${(props) => (props.lowOpacity ? 0.7 : 1)};
`;

const ColorPickerContainer = styled.div`
  position: absolute;
  top: 100px;
  left: 100px;
`;

const CoverClickDiv = styled.div`
  position: fixed;
  top: 0px;
  right: 0px;
  bottom: 0px;
  left: 0px;
  z-index: 1000;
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
