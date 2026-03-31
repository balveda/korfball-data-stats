import React from "react";
import styled from "styled-components";

import { Settings as SettingsIcon } from "@styled-icons/material/Settings";
import { Close as CloseIcon } from "@styled-icons/material/Close";

import SpriteIcon from "../../components/common/SpriteIcon";
import IconWrapper from "../../components/common/IconWrapper";
import CustomIcon from "../../components/common/CustomIcon";

import LiveCaptureActionDescription from "./LiveCaptureActionDescription";

const LiveCaptureStatus = ({
  teams,
  newWizzardAction,
  allActions,
  match,
  showConfig,
  setShowConfig,
  currentInputIndex,
  players,
}) => {
  const possessionTeam =
    newWizzardAction && newWizzardAction.possessionTeamId
      ? teams.find((t) => t.teamId === newWizzardAction.possessionTeamId)
      : null;

  const ballLocation =
    newWizzardAction && newWizzardAction.possessionTeamId
      ? newWizzardAction.attackTeamId === possessionTeam.teamId
        ? "in attack"
        : "in defence"
      : null;
  const lastAction = allActions.length
    ? allActions[allActions.length - 1]
    : null;

  if (!lastAction) return null;

  const showPossessionStatus =
    newWizzardAction &&
    !match.matchComplete &&
    possessionTeam &&
    currentInputIndex === 0;

  const showNewActionStatus = currentInputIndex > 0 && newWizzardAction;

  return (
    <Container>
      {match.matchComplete && <ButtonText>Match complete</ButtonText>}
      {showPossessionStatus && (
        <StatusSection>
          <PossessionStatus>
            <CustomIcon iconType="ball" size={16} />
            <SpriteIcon item={possessionTeam} height={16} />
            <TeamName>{possessionTeam.teamName}</TeamName>
            <Label>{`has possession ${ballLocation}`}</Label>
          </PossessionStatus>
        </StatusSection>
      )}
      {showNewActionStatus && (
        <StatusSection>
          <LiveCaptureActionDescription
            teams={teams}
            players={players}
            action={newWizzardAction}
            match={match}
            actions={allActions}
          />
        </StatusSection>
      )}

      {!showConfig && (
        <ShowConfigWrapper
          size={30}
          active={showConfig}
          onClick={() => setShowConfig((state) => !state)}
        >
          {showConfig ? <CloseIcon /> : <SettingsIcon />}
        </ShowConfigWrapper>
      )}
    </Container>
  );
};

export default LiveCaptureStatus;

const Container = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  color: ${(props) => props.theme.colours.mainMatchColour};
  font-size: ${(props) => props.theme.commentary.fontSizes.text1}px;
  justify-content: center;
  position: relative;
  min-height: 80px;
`;

const StatusSection = styled.div`
  display: flex;
  align-items: center;
  margin: 0 auto;
  margin-top: 10px;
`;

const ShowConfigWrapper = styled(IconWrapper)`
  position: absolute;
  top: 20px;
  right: 0;
`;

const Label = styled.div`
  display: flex;
  padding-right: 5px;
  margin-left: 5px;
`;

const PossessionStatus = styled.div`
  display: flex;
  border-radius: 3px;
  align-items: center;
  margin: 5px;
  padding: 5px;
  background-color: ${(props) => props.theme.colours.buttonBackground};
  font-size: ${(props) => props.theme.commentary.fontSizes.text4}px;
`;

const TeamName = styled.div`
  display: flex;
  margin-left: 5px;
  margin-right: 3px;

  user-select: none;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
`;
