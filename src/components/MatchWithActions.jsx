import React from "react";
import styled from "styled-components";
import Switch from "react-switch";

import PanelRow from "./common/PanelRow";
import CustomIcon from "./common/CustomIcon";
import SpriteIcon from "./common/SpriteIcon";
import { ExpandLess as LessIcon } from "@styled-icons/material/ExpandLess";
import { ExpandMore as MoreIcon } from "@styled-icons/material/ExpandMore";

import IconWrapper from "./common/IconWrapper";

import VideoShortActionSettings from "./VideoShortActionSettings";

import { convertToMinutes, formatShortDate } from "../utils/formatText";

import {
  PlayerToken,
  HitKorfOutcomeToken,
  ShotTypeToken,
} from "./common/Tokens";
import { TOGGLE_ACTION_IN, TOGGLE_ACTION_OUT } from "hooks/allActionsTypes";

const ActionDetail = ({
  action,
  index,
  teams,
  players,
  handleToggle,
  handleShowHideActionSettings,
}) => {
  const { homeScore, awayScore } = action;

  const player = players.find((p) =>
    p.playerIds.includes(action.shootingPlayerId)
  );
  return (
    <ActionRow clickable={true} accent={index % 2 === 0} shouldHover={false}>
      <TokensWrapper>
        {action.goal === 1 && <CustomIcon iconType="ball" size={15} />}

        {player &&
          PlayerToken({
            player,
            teams,
          })}
        {action.shotType &&
          action.shotType !== "open" &&
          ShotTypeToken({ action })}
        {action.shot && !action.goal && HitKorfOutcomeToken({ action })}
        {(!!action.matchTimeInPeriod || action.matchTimeInPeriod === 0) && (
          <ActionTime data-tip="time in period">
            {convertToMinutes(action.matchTimeInPeriod)}
          </ActionTime>
        )}
      </TokensWrapper>
      <RightSideWrapper>
        <ScoreBox data-tip="score">{`${homeScore}-${awayScore}`}</ScoreBox>
      </RightSideWrapper>
      <Checkbox
        type="checkbox"
        checked={action.show}
        onChange={(e) => handleToggle({ action, e })}
      />

      {action.showActionSettings ? (
        <ShowHideIconWrapper
          size={20}
          onClick={() => {
            handleShowHideActionSettings({
              actionId: action.actionId,
              show: false,
            });
          }}
        >
          <LessIcon />{" "}
        </ShowHideIconWrapper>
      ) : (
        <ShowHideIconWrapper
          size={20}
          onClick={() => {
            handleShowHideActionSettings({
              actionId: action.actionId,
              show: true,
            });
          }}
        >
          <MoreIcon />
        </ShowHideIconWrapper>
      )}
    </ActionRow>
  );
};

const MatchWithActions = ({
  teams,
  players,
  actions,
  match,
  dispatchVideoShortActions,
  handleToggleMatch,
  handleShowHideActionSettings,
}) => {
  const matchTeams = [
    teams.find((t) => t.wkTeamId === match.wkHomeTeamId),
    teams.find((t) => t.wkTeamId === match.wkAwayTeamId),
  ];

  const handleToggleAction = ({ action }) => {
    if (action && action.actionId) {
      if (action.show) {
        dispatchVideoShortActions({
          type: TOGGLE_ACTION_OUT,
          payload: { actionId: action.actionId },
        });
      } else {
        dispatchVideoShortActions({
          type: TOGGLE_ACTION_IN,
          payload: { actionId: action.actionId },
        });
      }
    }
  };

  return (
    <Container>
      <MatchRow>
        <TeamWrapper>
          <SpriteIcon item={matchTeams[0]} height={16} />
          <TeamName>
            {matchTeams[0].teamNameShort
              ? matchTeams[0].teamNameShort
              : matchTeams[0].teamName}
          </TeamName>
        </TeamWrapper>
        <TeamWrapper>
          <SpriteIcon item={matchTeams[1]} height={16} />
          <TeamName>
            {matchTeams[1].teamNameShort
              ? matchTeams[1].teamNameShort
              : matchTeams[1].teamName}
          </TeamName>
        </TeamWrapper>
        <MatchRowSection>{formatShortDate(match.date)}</MatchRowSection>

        <ToggleSwitch
          uncheckedIcon={false}
          checkedIcon={false}
          height={20}
          width={40}
          onChange={(e) => handleToggleMatch({ matchId: match.matchId, e })}
          checked={match.showAllActions}
        />
      </MatchRow>
      {match.showAllActions &&
        actions.map((action, index) => {
          return (
            <ActionWrapper key={action.actionId}>
              <ActionDetail
                action={action}
                index={index}
                teams={teams}
                match={match}
                players={players}
                handleToggle={handleToggleAction}
                handleShowHideActionSettings={handleShowHideActionSettings}
              />
              {action.showActionSettings && (
                <ActionSettings>
                  <VideoShortActionSettings
                    action={action}
                    dispatchVideoShortActions={dispatchVideoShortActions}
                  />
                </ActionSettings>
              )}
            </ActionWrapper>
          );
        })}
    </Container>
  );
};

export default MatchWithActions;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 14px;
`;

const ToggleSwitch = styled(Switch)`
  margin-top: 3px;
  scale: 0.9;
`;

const ActionRow = styled(PanelRow)`
  padding: 5px;
  width: 100%;
  opacity: ${(props) => (props.fade ? 0.5 : 1)};
  min-height: 40px;
  justify-content: center;
  align-items: center;
`;

const MatchRow = styled(PanelRow)`
  padding: 5px;
  width: 100%;
  opacity: ${(props) => (props.fade ? 0.5 : 1)};
  min-height: 40px;
  justify-content: center;
  align-items: center;
  border-top: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  border-bottom: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
`;

const MatchRowSection = styled.div`
  display: flex;
  flex: 1;
`;

const ScoreBox = styled.div`
  display: flex;
  margin-right: 5px;
  justify-content: center;
  flex-direction: column;
  margin-right: 4px;
  text-align: right;
  font-size: 18px;
  opacity: 0.6;
`;

const TokensWrapper = styled.div`
  display: flex;
  &:first-child {
    margin-left: 0;
  }
  width: 350px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  align-items: center;
`;

const RightSideWrapper = styled.div`
  display: flex;
  flex: 1;
  padding-right: 5px;
  justify-content: flex-end;
  align-items: right;
  min-width: 120px;
`;

const ActionTime = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  margin-right: 5px;
  margin-left: 10px;
  text-align: right;
  font-size: 10px;
  opacity: 0.6;
`;

const TeamWrapper = styled.div`
  display: flex;
  justify-content: flex-start;
  align-items: center;
  width: 33%;
`;

const TeamName = styled.span`
  margin-left: 5px;
`;

const ShowHideIconWrapper = styled(IconWrapper)`
  margin-left: 5px;
  padding-bottom: 5px;
`;

const ActionSettings = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
`;

const ActionWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const Checkbox = styled.input`
  margin-top: 5px;
  margin-right: 10px;
  height: 22px;
  width: 22px;
  display: flex;
  justify-content: center;
  flex-direction: column;
  cursor: pointer;
  background-color: ${(props) => props.theme.colours.navbarBackground};
`;
