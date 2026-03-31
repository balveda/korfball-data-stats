import React from "react";
import styled from "styled-components";

import { nanoid } from "nanoid";

import { CloseFullscreen as CloseIcon } from "@styled-icons/material/CloseFullscreen";
import { ChangeCircle as SwitchDivisionsIcon } from "@styled-icons/material/ChangeCircle";
import { ArrowCircleUp as AddGoalIcon } from "@styled-icons/material/ArrowCircleUp";
import { ArrowCircleDown as MinusGoalIcon } from "@styled-icons/material/ArrowCircleDown";

import IconWrapper from "../common/IconWrapper";

import {
  ADD_TEAM_GOAL,
  DELETE_TEAM_GOAL,
} from "../../hooks/commentary/commentaryDataTypes";

const ManualCommentaryFullScreenHeader = ({
  handleToggleAttackTeam,
  setShowFullScreen,
  teams,
  attackTeamId,
  processTeamGoalUpDown,
  matchType,
  showTeamColours,
}) => {
  const teamsAreInARow = false;
  const showCloseFullScreen = true;
  return (
    <Container>
      <ScoreContainer clickable={matchType !== "wkImport"}>
        <ScoreToken
          colour={showTeamColours ? teams[0].colour : null}
          textColour={showTeamColours ? teams[0].textColour : null}
        >
          {matchType === "manual" && (
            <ScoreUpDownWrapper colour={teams[0].colour}>
              <AddGoalIconWrapper
                onClick={() =>
                  processTeamGoalUpDown({
                    actionType: ADD_TEAM_GOAL,
                    teamId: teams[0].teamId,
                    actionId: nanoid(),
                  })
                }
              >
                <AddGoalIcon />
              </AddGoalIconWrapper>

              {teams[0].score > 0 && (
                <AddGoalIconWrapper
                  onClick={() =>
                    processTeamGoalUpDown({
                      actionType: DELETE_TEAM_GOAL,
                      teamId: teams[0].teamId,
                      actionId: nanoid(),
                    })
                  }
                >
                  <MinusGoalIcon />
                </AddGoalIconWrapper>
              )}
            </ScoreUpDownWrapper>
          )}
          {teams[0].score}
        </ScoreToken>
        <ScoreToken
          colour={showTeamColours ? teams[1].colour : null}
          textColour={showTeamColours ? teams[1].textColour : null}
        >
          {matchType === "manual" && (
            <ScoreUpDownWrapper colour={teams[1].colour}>
              <AddGoalIconWrapper
                onClick={() =>
                  processTeamGoalUpDown({
                    actionType: ADD_TEAM_GOAL,
                    teamId: teams[1].teamId,
                    actionId: nanoid(),
                  })
                }
              >
                <AddGoalIcon />
              </AddGoalIconWrapper>

              {teams[1].score > 0 && (
                <AddGoalIconWrapper
                  onClick={() =>
                    processTeamGoalUpDown({
                      actionType: DELETE_TEAM_GOAL,
                      teamId: teams[1].teamId,
                      actionId: nanoid(),
                    })
                  }
                >
                  <MinusGoalIcon />
                </AddGoalIconWrapper>
              )}
            </ScoreUpDownWrapper>
          )}
          {teams[1].score}
        </ScoreToken>
      </ScoreContainer>
      {teamsAreInARow && (
        <>
          <LeftSide>
            {teams[0].teamId === attackTeamId && (
              <AttackToken>Attack</AttackToken>
            )}
          </LeftSide>
          <RightSide>
            {teams[1].teamId === attackTeamId && (
              <AttackToken>Attack</AttackToken>
            )}
          </RightSide>
        </>
      )}
      <FullTopSection showToken={!teamsAreInARow}>
        <AttackToken>Attack</AttackToken>
      </FullTopSection>
      <RightSideControlsWrapper>
        <SwitchDivisionsIconWrapper
          onClick={handleToggleAttackTeam}
          showRight={!teamsAreInARow}
        >
          <SwitchDivisionsIcon />
        </SwitchDivisionsIconWrapper>

        {showCloseFullScreen && (
          <CloseIconWrapper onClick={() => setShowFullScreen(false)}>
            <CloseIcon />
          </CloseIconWrapper>
        )}
      </RightSideControlsWrapper>
    </Container>
  );
};

export default ManualCommentaryFullScreenHeader;

const Container = styled.div`
  display: flex;
  color: ${(props) => props.theme.commentary.colours.navTextColour};
  z-index: 200;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  width: 100%;
  z-index: 1;
  position: relative;
  align-items: center;
  min-height: ${(props) => props.theme.commentary.fontSizes.text1 * 2}px;
`;

const ScoreContainer = styled.div`
  display: flex;
  flex-direction: row;
  height: 100%;
  align-items: center;
  position: absolute;
  top: 0;
  left: 20px;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
`;

const ScoreUpDownWrapper = styled.div`
  position: absolute;
  top: -1px;
  left: -1px;
  width: ${(props) => props.theme.commentary.fontSizes.text2 * 1.5}px;
  display: flex;
  flex-direction: column;
  color: ${(props) => props.textColour};
  border: 1px solid ${(props) => props.textColour};
  background-color: ${(props) => props.colour};
  display: none;
  justify-content: center;
  align-items: center;
  border-radius: 3px;
  padding: 2px 0;
`;

const ScoreToken = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 2px;
  margin-right: 5px;
  border-radius: 3px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text2}px;
  color: ${(props) => props.textColour};
  background-color: ${(props) => props.colour};
  width: ${(props) => props.theme.commentary.fontSizes.text2 * 1.5}px;
  justify-content: center;
  align-items: center;
  position: relative;
  &:hover ${ScoreUpDownWrapper} {
    display: flex;
  }
`;

const RightSideControlsWrapper = styled.div`
  position: absolute;
  right: 5px;
  top: ${(props) => props.theme.commentary.fontSizes.text1 / 3}px;
  display: flex;
  align-items: center;
  padding-right: 5px;
`;

const SwitchDivisionsIconWrapper = styled(IconWrapper)`
  display: flex;
  cursor: pointer;
  align-item: left;
  height: ${(props) => props.theme.commentary.fontSizes.text1 * 1.4}px;
  width: ${(props) => props.theme.commentary.fontSizes.text1 * 1.4}px;
  opacity: 0.8;
  z-index: 100;
  @media (${(props) => props.theme.device.tablet}) {
    right: ${(props) => (props.showRight ? "5%" : "50%")};
  }
`;

const AttackToken = styled.div`
  display: flex;
  padding: 4px 4px 0 4px;
  margin: auto;
  font-size: ${(props) => props.theme.commentary.fontSizes.text1}px;
`;

const LeftSide = styled.div`
  display: none;
  flex: 1;
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

const RightSide = styled.div`
  display: none;
  flex: 1;
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

const FullTopSection = styled.div`
  width: 100%;
  display: ${(props) => (props.showToken ? "flex" : "none")};
`;

const CloseIconWrapper = styled(IconWrapper)`
  display: flex;
  margin-left: 5px;
  cursor: pointer;
  width: ${(props) => props.theme.commentary.fontSizes.text1 * 1}px;
  height: ${(props) => props.theme.commentary.fontSizes.text1 * 1}px;
  opacity: 0.7;
  z-index: 100;
`;

const AddGoalIconWrapper = styled(IconWrapper)`
  display: flex;
  cursor: pointer;
  width: ${(props) => props.theme.commentary.fontSizes.text1 * 1.1}px;
  height: ${(props) => props.theme.commentary.fontSizes.text1 * 1.1}px;
  opacity: 1;
  z-index: 100;
  margin-bottom: 2px;
`;
