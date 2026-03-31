import React from "react";
import styled from "styled-components";
import Switch from "react-switch";

import { Close as CloseIcon } from "@styled-icons/material/Close";

import PanelRow from "../../components/common/PanelRow";
import LiveCaptureTeamConfig from "./LiveCaptureTeamConfig";
import { UPDATE_CONFIG } from "../../hooks/liveCapture/reducers/configsReducerTypes";
import { RESET_WIZZARD } from "../../hooks/liveCapture/useLiveWizzardStateTypes";

import IconWrapper from "components/common/IconWrapper";

const LiveCaptureSettings = ({
  matchId,
  teams,
  match,
  dispatchLocalData,
  dispatchWizzardState,
  showTeamColours,
  showConfig,
  setShowConfig,
}) => {
  const trackMatchTimeConfig = match.configArray.find(
    (config) => config.configId === "trackMatchTime"
  );

  const showTeamColoursConfig = match.configArray.find(
    (config) => config.configId === "showTeamColours"
  );

  return (
    <Container>
      <HeaderRow>
        <HeaderText>Settings</HeaderText>
        {showConfig && (
          <CloseIconWrapper
            size={30}
            active={showConfig}
            onClick={() => setShowConfig((state) => !state)}
          >
            <CloseIcon />
          </CloseIconWrapper>
        )}
      </HeaderRow>
      <FilterRow>
        <SettingsSection>
          <Description>{trackMatchTimeConfig.description}</Description>
          <ToggleSwitch
            height={20}
            width={44}
            checkedIcon={false}
            onChange={(newState) => {
              dispatchLocalData({
                type: UPDATE_CONFIG,
                payload: {
                  configId: trackMatchTimeConfig.configId,
                  active: newState,
                  matchId,
                },
              });
              dispatchWizzardState({ type: RESET_WIZZARD });
            }}
            checked={trackMatchTimeConfig.active}
          />
        </SettingsSection>
        <SettingsSection>
          <Description>{showTeamColoursConfig.description}</Description>
          <ToggleSwitch
            height={20}
            width={44}
            checkedIcon={false}
            onChange={(newState) => {
              dispatchLocalData({
                type: UPDATE_CONFIG,
                payload: {
                  configId: showTeamColoursConfig.configId,
                  active: newState,
                  matchId,
                },
              });
              dispatchWizzardState({ type: RESET_WIZZARD });
            }}
            checked={showTeamColoursConfig.active}
          />
        </SettingsSection>
      </FilterRow>
      <TeamsWrapper>
        {teams.map((team) => {
          const teamRole =
            team.teamId === match.homeTeamId ? "homeTeam" : "awayTeam";
          const teamConfigs = [
            ...match.configArray.filter((c) => c.teamRole === teamRole),
            ...match.configArray.filter((c) => !c.teamRole),
          ];
          return (
            <LiveCaptureTeamConfig
              key={team.teamId}
              team={team}
              configs={teamConfigs}
              dispatchLocalData={dispatchLocalData}
              dispatchWizzardState={dispatchWizzardState}
              matchId={matchId}
              showTeamColours={showTeamColours}
            />
          );
        })}
      </TeamsWrapper>
    </Container>
  );
};

export default LiveCaptureSettings;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 14px;
  width: 100%;
  height: 100%;
  font-size: 24px;
  padding-right: 20px;
`;

const CloseIconWrapper = styled(IconWrapper)`
  position: absolute;
  top: 0;
  right: 0;
`;

const HeaderRow = styled(PanelRow)`
  justify-content: center;
  position: relative;
  width: 100%;
`;

const HeaderText = styled.div`
  display: flex;
`;

const FilterRow = styled(PanelRow)`
  justify-content: space-between;
`;

const TeamsWrapper = styled.div`
  display: flex;
  width: 100%;
  padding: 0 10px;
  margin-top: 5px;
  border-top: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
`;

const ToggleSwitch = styled(Switch)`
  margin-left: 5px;
`;

const Description = styled.div``;

const SettingsSection = styled.div`
  display: flex;
  align-items: center;
`;
