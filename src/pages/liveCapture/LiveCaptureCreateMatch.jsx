import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { nanoid } from "nanoid";

import Switch from "react-switch";

import { NotStarted as CreateMatchIcon } from "@styled-icons/material/NotStarted";

import IconWrapper from "components/common/IconWrapper";

import { createLiveMatch } from "../../utils/liveCaptureFunctions";
import { CREATE_MATCH } from "./../../hooks/liveCapture/useLiveCaptureLocalDataTypes";

const LiveCaptureCreateMatch = ({ localDataStored, dispatchLocalData }) => {
  const navigate = useNavigate();
  const [newMatchId] = useState(nanoid());
  const matches = localDataStored.matches;
  const lastMatch = matches.length ? matches[matches.length - 1] : null;
  const initialSettings = lastMatch
    ? {
        matchPeriods: lastMatch.matchPeriods,
        matchDuration: lastMatch.matchDuration,
        realMatchTime: lastMatch.realMatchTime,
      }
    : { matchPeriods: 4, matchDuration: 2400, realMatchTime: true };
  const [settings, setSettings] = useState(initialSettings);

  const handleCreateLiveMatch = async () => {
    const newMatchData = await createLiveMatch();
    newMatchData.matchId = newMatchId;
    dispatchLocalData({
      type: CREATE_MATCH,
      payload: { newMatchData: JSON.parse(JSON.stringify(newMatchData)) },
    });
  };

  useEffect(() => {
    if (matches.find((m) => m.matchId === newMatchId)) {
      navigate(`/live-capture-match/${newMatchId}`);
    }
  }, [matches, navigate, newMatchId]);

  return (
    <Container>
      <HeaderRow>
        <HeaderText>Create new match</HeaderText>
      </HeaderRow>
      <SettingsPanel>
        <SettingsRow>
          <SettingsLabel>Match duration in minutes</SettingsLabel>
          <MatchDurationInput
            value={settings.matchDuration}
            onChange={(e) =>
              setSettings({ ...settings, matchDuration: e.target.value })
            }
            width="80px"
          />
        </SettingsRow>
        <SettingsRow>
          <SettingsLabel>Number of periods</SettingsLabel>
          <MatchPeriodsInput
            value={settings.matchPeriods}
            onChange={(e) =>
              setSettings({ ...settings, matchPeriods: e.target.value })
            }
            width="40px"
          />
        </SettingsRow>
        <SettingsRow>
          <SettingsLabel>Match real time</SettingsLabel>
          <ToggleSwitch
            height={18}
            width={40}
            checkedIcon={false}
            onChange={(newState) => {
              setSettings({ ...settings, realMatchTime: newState });
            }}
            checked={settings.realMatchTime}
          />
        </SettingsRow>
      </SettingsPanel>
      <MetaButton onClick={handleCreateLiveMatch} active={true}>
        <IconWrapper size={32}>
          <CreateMatchIcon />
        </IconWrapper>
        <ButtonText>Start match</ButtonText>
      </MetaButton>
    </Container>
  );
};

export default LiveCaptureCreateMatch;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 5px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const ToggleSwitch = styled(Switch)`
  margin: 5px 0 5px auto;
`;

const HeaderRow = styled.div`
  display: flex;
  width: 100%;
`;

const HeaderText = styled.div`
  display: flex;
`;

const SettingsPanel = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
`;

const SettingsRow = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  border: 1px solid silver;
  justify-content: space-between;
`;

const SettingsLabel = styled.div`
  display: flex;
  padding: 10px 5px;
`;

const MatchDurationInput = styled.input`
  display: flex;
  justify-content: flex-end;
  text-align: right;
  flex-direction: column;
  height: 40px;
  padding: 4px;
  width: ${(props) => props.width};
  outline: none;
  color: white;
  background-color: transparent;
  border-color: ${(props) => props.theme.colours.whiteOpacity20};
  background-color: ${(props) => props.theme.colours.black};
  border-radius: 3px;
  &:focus {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
`;

const MatchPeriodsInput = styled.input`
  display: flex;
  justify-content: flex-end;
  text-align: right;
  flex-direction: column;
  height: 40px;
  padding: 4px;
  width: ${(props) => props.width};
  outline: none;
  color: white;
  background-color: transparent;
  border-color: ${(props) => props.theme.colours.whiteOpacity20};
  border-radius: 3px;
  background-color: ${(props) => props.theme.colours.black};
  &:focus {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
`;

const MetaButton = styled.button`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 3px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
    opacity: 1;
  }
  opacity: ${(props) => (props.active ? 1 : 0.5)};
  &:active {
    transform: translateY(2px);
  }
  color: ${(props) => props.textColour || props.theme.colours.mainColour};
  background-color: ${(props) =>
    props.colour || props.theme.colours.buttonBackground};
  cursor: pointer;
  margin-right: 5px;
  max-width: 200px;
  justify-content: center;
  margin: 10px auto;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
`;
