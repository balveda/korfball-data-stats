import React, { useState } from "react";
import styled from "styled-components";
import Switch from "react-switch";

import { useUser } from "../../context/UserContext";

import { Edit as EditIcon } from "@styled-icons/material/Edit";
import { TimerOff as EndPeriodIcon } from "@styled-icons/material/TimerOff";
import { PlusOne as CreateSubIcon } from "@styled-icons/material/PlusOne";
import { Pending as PendingIcon } from "@styled-icons/material/Pending";
import { Keyboard as KeyboardIcon } from "@styled-icons/material/Keyboard";
import { Refresh as RefreshIcon } from "@styled-icons/material/Refresh";
import { Update as UpdateIcon } from "@styled-icons/material/Update";

// import CaptureSummaryLive from "components/CaptureSummaryLive";

import { useDispatchUiState } from "../../context/UiContext";

import IconWrapper from "../common/IconWrapper";
import CustomIcon from "../common/CustomIcon";
import ActionDetailsRow from "../common/ActionDetailsRow";
import ConfigTeamsColours from "../ConfigTeamsColours";
import ConfigInputsColours from "../ConfigInputsColours";

import {
  convertToMinutes,
  convertToSecondsWithSign,
} from "../../utils/formatText";

import {
  processTaggedMatchData,
  setMatchHasMatchImage,
  setMatchPlayGoldenGoal,
} from "../../api/apiFunctions";
import { handleGetLivePendingSubs } from "../../utils/matchCaptureHelperFunctions";

import {
  TOGGLE_SHOW_KEYBOARD_SHORTCUTS,
  TOGGLE_SHOW_PENDING_SUBS,
} from "../../context/uiStateTypes";
import { CREATE_MODAL_OBJECT } from "../../context/uiStateTypes";
import { PROCESS_WIZZARD_COMMAND } from "../../hooks/wizzardTypes";
import { UPDATE_TEAM_AND_SAVE } from "../../hooks/teamsTypes";
import { TOGGLE_SHOW_EDIT_ACTION_PANEL } from "./../../context/uiStateTypes";
import { SET_INPUT_VIDEO_SPEED } from "hooks/videoStateTypes";

const WizzardMenu = ({
  match,
  setMatch,
  allActions,
  currentActionIndex,
  videoState,
  pendingSubs,
  handleSeekTo,
  dispatchWizzardState,
  teams,
  setPendingSubs,
  players,
  dispatchTeams,
  localData,
  dispatchLocalData,
  competition,
  dispatchVideoState,
}) => {
  const [apiCallStatus, setApiCallStatus] = useState("");
  const dispatchUiState = useDispatchUiState();
  const { user } = useUser();
  const lastAction = allActions.length
    ? allActions[allActions.length - 1]
    : null;
  const lastActionIndex = lastAction ? lastAction.actionIndex : null;
  const lastActionTime = lastAction ? lastAction.createdAt : null;
  const timeSinceLastAction =
    lastActionTime && videoState.videoRef
      ? lastActionTime - videoState.videoRef.getCurrentTime()
      : null;
  const lastActionId = lastAction ? lastAction.actionId : null;
  const totalMatchTime = allActions.reduce((acc, val) => {
    return acc + val.addToMatchTime;
  }, 0);
  const activePeriods = allActions.reduce((acc, val) => {
    if (val.startOfPeriod) return acc + 1;
    if (val.endOfPeriod) {
      return acc - 1;
    } else {
      return acc;
    }
  }, 0);
  const timeToEndOfPeriod =
    match.matchDuration / match.matchPeriods - lastAction.matchTimeInPeriod;
  match.captureSummary = {
    numberOfActions: allActions.length,
    totalMatchTime,
    percentageCompleted: totalMatchTime / match.matchDuration,
  };
  const numberOfCompletedSubstitutions = allActions.reduce((acc, val) => {
    return val.actionType === "substitution" ? acc + 1 : acc;
  }, 0);

  const handleProcessTaggedMatchData = async () => {
    processTaggedMatchData({ matchId: match.matchId }).then((data) =>
      setMatch(data)
    );
  };

  const handleSetPlayGoldenGoal = (newPlayGoldenGoal) => {
    setMatchPlayGoldenGoal({
      matchId: match.matchId,
      playGoldenGoal: newPlayGoldenGoal,
    }).then((result) => {
      setMatch({ ...match, playGoldenGoal: result.playGoldenGoal });
    });
  };

  const handleSetHasMatchImage = (newHasMatchImage) => {
    setMatchHasMatchImage({
      matchId: match.matchId,
      hasMatchImage: newHasMatchImage,
    }).then((result) => {
      setMatch({ ...match, hasMatchImage: result.hasMatchImage });
    });
  };

  const handleGetLivePendingSubsClick = async () => {
    setApiCallStatus("loading");
    const success = await handleGetLivePendingSubs({
      setPendingSubs,
      wkMatchId: match.wkMatchId,
      competitionId: match.competitionId,
      seniorInternationalMatch: match.seniorInternationalMatch,
    });
    if (success) {
      setApiCallStatus("success");
    } else {
      setApiCallStatus("failed");
    }
  };

  const handleSaveTeam = (team) => {
    dispatchTeams({ type: UPDATE_TEAM_AND_SAVE, payload: { team } });
  };
  const showGetApiData = !match.finished || true;
  const showProcessTaggedMatchData =
    user?.role === "admin" && match.matchComplete;

  return (
    <Container>
      {lastAction && (
        <Row>
          <LabelText>Last action time:</LabelText>
          <ValueText>{convertToSecondsWithSign(timeSinceLastAction)}</ValueText>
          <MetaButton
            disabled={lastActionIndex !== currentActionIndex}
            active
            onClick={() => {
              dispatchUiState({
                type: TOGGLE_SHOW_EDIT_ACTION_PANEL,
                payload: {
                  editActionId: lastActionId,
                },
              });
            }}
          >
            <IconWrapper size={20} clickable>
              <EditIcon />
            </IconWrapper>
            <Text>Edit/delete last action</Text>
          </MetaButton>
        </Row>
      )}
      {lastAction && (
        <ActionDetailsRow
          teams={teams}
          players={players}
          action={lastAction}
          videoState={videoState}
          handleSeekTo={handleSeekTo}
          match={match}
          accent={false}
        />
      )}
      {showGetApiData && (
        <Row>
          <LabelText>Get api data (key-C):</LabelText>
          <MetaButton
            disabled={apiCallStatus === "loading"}
            onClick={handleGetLivePendingSubsClick}
          >
            <IconWrapper size={20}>
              <RefreshIcon />
            </IconWrapper>
            <Text>
              {apiCallStatus === "loading" ? "loading..." : "Refresh data"}
            </Text>
          </MetaButton>
          {apiCallStatus === "success" && <Text>Data loaded</Text>}
        </Row>
      )}
      <Row>
        <LabelText>Time to end of period:</LabelText>
        <ValueText>
          {convertToMinutes(
            activePeriods > 0
              ? timeToEndOfPeriod
              : match.matchDuration / match.matchPeriods
          )}
        </ValueText>
        {activePeriods > 0 && (
          <MetaButton
            active
            onClick={() => {
              dispatchWizzardState({
                type: PROCESS_WIZZARD_COMMAND,
                payload: {
                  teams,
                  match,
                  allActions,
                  wizzardCommand: "endPeriod",
                  createdAt: videoState.playedSeconds,
                  competition,
                },
              });
            }}
          >
            <IconWrapper size={20} clickable>
              <EndPeriodIcon />
            </IconWrapper>
            <Text>End Period</Text>
          </MetaButton>
        )}
      </Row>
      <Row>
        <LabelText>Completed substitutions:</LabelText>
        <ValueText>{`${numberOfCompletedSubstitutions}/${
          numberOfCompletedSubstitutions + pendingSubs.length
        }`}</ValueText>
        <MetaButton
          onClick={() => {
            dispatchUiState({
              type: TOGGLE_SHOW_PENDING_SUBS,
            });
          }}
        >
          <IconWrapper size={20} clickable>
            <PendingIcon />
          </IconWrapper>
          <Text>Show pending subs</Text>
        </MetaButton>
      </Row>
      {false && (
        <Row>
          <LabelText>Create a new match player:</LabelText>
          <MetaButton
            active
            onClick={() => {
              dispatchUiState({
                type: CREATE_MODAL_OBJECT,
                payload: {
                  value: {
                    modalType: "createSubstitute",
                    modalId: "createSubstitute",
                    headerText: "Create new substitute",
                  },
                },
              });
            }}
          >
            <IconWrapper size={20} clickable>
              <CreateSubIcon />
            </IconWrapper>
            <Text>Create new substitute</Text>
          </MetaButton>
        </Row>
      )}
      <Row>
        <LabelText>Insert substitution:</LabelText>
        <MetaButton
          active
          onClick={() => {
            dispatchWizzardState({
              type: PROCESS_WIZZARD_COMMAND,
              payload: {
                teams,
                match,
                allActions,
                wizzardCommand: "substitution",
                insertAtLastClockedStopped: true,
                createdAt: videoState.playedSeconds,
              },
            });
          }}
        >
          <CustomIcon
            iconType="substitution"
            size={18}
            fill="white"
            stroke="white"
          />
          <Text>Insert substitute at last clock stopped</Text>
        </MetaButton>
      </Row>
      <Row>
        <LabelText>Show keyboard shortcuts (key-T):</LabelText>
        <MetaButton
          active
          onClick={() => {
            dispatchUiState({
              type: TOGGLE_SHOW_KEYBOARD_SHORTCUTS,
            });
          }}
        >
          <IconWrapper size={20} clickable>
            <KeyboardIcon />
          </IconWrapper>
          <Text>Keyboard shortcuts</Text>
        </MetaButton>
      </Row>
      <Row>
        <LabelText>Set input video speed:</LabelText>
        <TextButton
          active={videoState.inputVideoSpeed === 0.25}
          onClick={() => {
            dispatchVideoState({
              type: SET_INPUT_VIDEO_SPEED,
              payload: { inputVideoSpeed: 0.25 },
            });
          }}
        >
          0.25
        </TextButton>
        <TextButton
          active={videoState.inputVideoSpeed === 0.5}
          onClick={() => {
            dispatchVideoState({
              type: SET_INPUT_VIDEO_SPEED,
              payload: { inputVideoSpeed: 0.5 },
            });
          }}
        >
          0.5
        </TextButton>
        <TextButton
          active={videoState.inputVideoSpeed === 1}
          onClick={() => {
            dispatchVideoState({
              type: SET_INPUT_VIDEO_SPEED,
              payload: { inputVideoSpeed: 1 },
            });
          }}
        >
          1
        </TextButton>
      </Row>
      <Row>
        <LabelText>colours:</LabelText>
        <ConfigTeamsColours teams={teams} handleSaveTeam={handleSaveTeam} />
        <ConfigInputsColours
          localData={localData}
          dispatchLocalData={dispatchLocalData}
        />
      </Row>

      {match.matchComplete && (
        <Row>
          <LabelText>Has match image:</LabelText>
          <ToggleSwitch
            uncheckedIcon={false}
            checkedIcon={false}
            height={20}
            width={38}
            onChange={(e) => handleSetHasMatchImage(e)}
            checked={match.hasMatchImage ? true : false}
          />
        </Row>
      )}
      {match.leagueId === "wk" && (
        <Row>
          <LabelText>Play golden goal:</LabelText>
          <ToggleSwitch
            uncheckedIcon={false}
            checkedIcon={false}
            height={20}
            width={38}
            onChange={(e) => handleSetPlayGoldenGoal(e)}
            checked={match.playGoldenGoal ? true : false}
          />
        </Row>
      )}
      {match.dataURL && (
        <Row>
          <Link href={match.dataURL} target="_blank">
            Original match data from worldkorfball.sport
          </Link>
        </Row>
      )}
      <Row>
        <Link
          href={`${window.location.origin}/match-view/${match.matchId}`}
          target="_blank"
        >
          Link to view match on korfball.io
        </Link>
      </Row>
      {showProcessTaggedMatchData && (
        <Row>
          <LabelText>
            {match.statsUpdatedAfterMatch
              ? "match completed and data processed"
              : "match complete:"}
          </LabelText>
          {!match.statsUpdatedAfterMatch && (
            <MetaButton active onClick={handleProcessTaggedMatchData}>
              <IconWrapper size={20} clickable>
                <UpdateIcon />
              </IconWrapper>
              <Text>Process match data</Text>
            </MetaButton>
          )}
        </Row>
      )}
    </Container>
  );
};

export default WizzardMenu;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 700px;
  font-size: 18px;
  z-index: 10;
`;

const TextButton = styled.div`
  display: flex;
  margin-right: 5px;
  padding: 5px;
  font-size: 14px;
  border-radius: 3px;
  justify-content: center;
  border: 1px solid
    ${(props) =>
      props.active
        ? props.theme.colours.whiteOpacity80
        : props.theme.colours.whiteOpacity20};
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
  cursor: ${(props) => (props.active ? "default" : "pointer")};
`;

const MetaButton = styled.button`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 3px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
    background: ${(props) =>
      props.colour || props.theme.colours.blackOpacity80};
    color: ${(props) => props.textColour || props.theme.colours.whiteOpacity80};
  }
  opacity: ${(props) => (!props.disabled ? 1 : 0.5)};
  &:active {
    transform: translateY(2px);
  }
  color: ${(props) => props.textColour || props.theme.colours.whiteOpacity60};
  background-color: ${(props) =>
    props.colour || props.theme.colours.blackOpacity60};
  cursor: pointer;
  margin-right: 5px;
  margin-left: auto;
`;

const Text = styled.div`
  display: flex;
  margin-right: 5px;
  align-items: center;
  white-space: nowrap;
`;

const Row = styled.div`
  display: flex;
  flex-direction: row;
  padding: 5px 10px;
  width: 100%;
  min-height: 40px;
  align-items: center;
  border-top: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
`;

const Link = styled.a`
  display: flex;
  align-items: center;
  margin-right: 5px;
  text-decoration: none;
  outline: none;
  color: white;
  text-transform: uppercase;
  opacity: 0.8;
  font-size: 14px;
`;

const LabelText = styled.div`
  display: flex;
  margin-right: 5px;
  text-transform: uppercase;
  font-size: 14px;
  opacity: 0.7;
  margin: auto 5px;
  ${"" /* margin-right: auto; */}
`;

const ValueText = styled.div`
  display: flex;
  margin-right: 5px;
  width: 100px;
  margin-right: auto;
  font-size: 16px;
`;

const ToggleSwitch = styled(Switch)`
  margin-top: 3px;
`;
