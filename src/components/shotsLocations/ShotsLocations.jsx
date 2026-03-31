import React, {
  useState,
  useEffect,
  useRef,
  useLayoutEffect,
  useMemo,
  useCallback,
} from "react";
import styled from "styled-components";
import { SketchPicker } from "react-color";

import { useDispatchUiState } from "../../context/UiContext";

import KorfPitchLocator from "./KorfPitchLocator";
import VideoFineControls from "./VideoFineControls";

import { ColorLens as ColourPickerIcon } from "@styled-icons/material/ColorLens";
import { SwitchCamera as SwitchEndsIcon } from "@styled-icons/material/SwitchCamera";
import { Save as SaveIcon } from "@styled-icons/material/Save";
import { Cancel as CancelIcon } from "@styled-icons/material/Cancel";
import { Edit as EditIcon } from "@styled-icons/material/Edit";
import { BubbleChart as PeekIcon } from "@styled-icons/material/BubbleChart";
import { Undo as UndoIcon } from "@styled-icons/material/Undo";

import FilterTeams from "../common/FilterTeams";
import PanelRow from "../common/PanelRow";
import { PlayerToken, TeamToken } from "../common/Tokens";
import IconWrapper from "../common/IconWrapper";

import { convertToMinutes, parseTimeDifference } from "../../utils/formatText";

import { saveAction, saveMatch } from "../../api/apiFunctions";
import { SAVE_EDIT_ACTION } from "../../hooks/allActionsTypes";
import { TOGGLE_SHOW_EDIT_ACTION_PANEL } from "../../context/uiStateTypes";
import {
  SLOW_DOWN_FOR_INPUT,
  SET_NAVIGATION_TYPE,
} from "../../hooks/videoStateTypes";
import { UPDATE_TEAM_AND_SAVE } from "../../hooks/teamsTypes";

const pixelsToMeters = (pixels, pitchSize) => pixels / ((pitchSize / 400) * 20);

const mapLocationToStandard = ({ shotLocation, side, pitchSize }) => {
  if (!shotLocation) return null;
  switch (side) {
    case "left":
      return {
        x: pixelsToMeters(shotLocation.y - pitchSize / 2, pitchSize),
        y: pixelsToMeters(shotLocation.x - pitchSize / 3, pitchSize),
        distanceToKorf: shotLocation.distanceToKorf,
      };
    case "right":
      return {
        x: pixelsToMeters(pitchSize / 2 - shotLocation.y, pitchSize),
        y: pixelsToMeters((pitchSize * 2) / 3 - shotLocation.x, pitchSize),
        distanceToKorf: shotLocation.distanceToKorf,
      };
    default:
  }
};

const saveLocation = ({
  shotLocation,
  currentShot,
  dispatchAllActions,
  setShotLocation,
  side,
  pitchSize,
}) => {
  if (currentShot) {
    currentShot.shotLocation = mapLocationToStandard({
      shotLocation,
      side,
      pitchSize,
    });
    if (currentShot.shotLocation) {
      dispatchAllActions({
        type: SAVE_EDIT_ACTION,
        payload: { value: { ...currentShot } },
      });
      saveAction({
        action: { ...currentShot },
      });

      setShotLocation(null);
    }
  }
};

const handleColourPickerChange = ({
  color,
  target,
  dispatchTeams,
  teams,
  setMatch,
  match,
}) => {
  switch (target) {
    case "team0":
      dispatchTeams({
        type: UPDATE_TEAM_AND_SAVE,
        payload: {
          team: {
            ...teams[0],
            shotColour: color.hex,
          },
        },
      });
      break;
    case "team1":
      dispatchTeams({
        type: UPDATE_TEAM_AND_SAVE,
        payload: {
          team: {
            ...teams[1],
            shotColour: color.hex,
          },
        },
      });
      break;
    case "pitch":
      {
        const updatedMatch = { ...match, pitchColour: color.hex };
        setMatch(updatedMatch);
        saveMatch({
          match: updatedMatch,
        });
      }
      break;
    default:
  }
};

const ShotsLocations = ({
  allActions,
  players,
  teams,
  dispatchAllActions,
  dispatchVideoState,
  videoState,
  setMatch,
  match,
  dispatchTeams,
  handleSeekTo,
}) => {
  const dispatchUiState = useDispatchUiState();
  const pitchColour = match.pitchColour ? match.pitchColour : "#5772BB";
  const [moveToNowTime, setMoveToNowTime] = useState();
  const [showHeatMap, setShowHeatMap] = useState(true);
  const pitchWrapperRef = useRef();
  const [pitchSize, setPitchSize] = useState(null);
  const [filterTeamId, setFilterTeamId] = useState();
  const [showEditColours, setShowEditColours] = useState(true);
  const [colourPickerTarget, setColourPickerTarget] = useState();
  const [showColourPicker, setShowColourPicker] = useState(false);
  const [shotLocation, setShotLocation] = useState(null);
  const [reverseSides, setReverseSides] = useState(false);
  const allShots = allActions.filter((a) => a.shot);
  const shotsToLocate = useMemo(() => {
    return allShots
      .filter((a) => !a.shotLocation)
      .filter((a) => !filterTeamId || a.attackTeamId === filterTeamId);
  }, [allShots, filterTeamId]);

  const locatedShots = allShots
    .filter((a) => a.shotLocation)
    .filter((a) => !filterTeamId || a.attackTeamId === filterTeamId);
  const currentShot = shotsToLocate[0];
  const showUndoLastShot = locatedShots.find(
    (a) => a.shotLocation && a.shotType !== "penalty"
  );

  const showFinishShotLocations =
    !match.shotLocationsSet &&
    allShots.length > 0 &&
    shotsToLocate.length === 0;

  const attackTeamId = currentShot?.attackTeamId;
  const side = useMemo(() => {
    return attackTeamId
      ? attackTeamId === match.homeTeamId
        ? reverseSides
          ? "left"
          : "right"
        : reverseSides
        ? "right"
        : "left"
      : "left";
  }, [attackTeamId, match.homeTeamId, reverseSides]);

  // set pitch width
  useLayoutEffect(() => {
    if (pitchWrapperRef.current) {
      setPitchSize(pitchWrapperRef.current.getBoundingClientRect().width);
    }
  }, []);

  const setLocationAndSave = useCallback(
    ({ shotLocation }) => {
      if (moveToNowTime) {
        currentShot.createdAt = moveToNowTime;
        setMoveToNowTime(null);
      }
      saveLocation({
        shotLocation,
        currentShot,
        dispatchAllActions,
        setShotLocation,
        side,
        pitchSize,
      });
    },
    [currentShot, dispatchAllActions, moveToNowTime, pitchSize, side]
  );

  // skip to next shot
  useEffect(() => {
    if (
      videoState.playing &&
      currentShot &&
      videoState.playedSeconds &&
      Math.abs(videoState.playedSeconds - currentShot.createdAt > 3)
    ) {
      setMoveToNowTime(null);
      handleSeekTo({
        seekToTime: currentShot.createdAt - 0.5,
        seekNotification: {
          seekFromTime: videoState.playedSeconds,
          seekToTime: currentShot.createdAt - 0.5,
          seekRealTime: Date.now(),
          seekType: "enhance",
          seekLabel: "",
        },
      });
    }
  }, [
    currentShot,
    dispatchVideoState,
    handleSeekTo,
    videoState.playedSeconds,
    videoState.playing,
  ]);

  // slow down and set navigation type for input
  useEffect(() => {
    dispatchVideoState({
      type: SET_NAVIGATION_TYPE,
      payload: { currentNavigationType: "seconds0.5" },
    });
    dispatchVideoState({
      type: SLOW_DOWN_FOR_INPUT,
    });
  }, [dispatchVideoState]);

  const undoLastShotLocation = () => {
    const lastShot = [...locatedShots]
      .reverse()
      .find((s) => s.shotType !== "penalty");
    if (lastShot) {
      lastShot.shotLocation = null;
      dispatchAllActions({
        type: SAVE_EDIT_ACTION,
        payload: { value: { ...lastShot } },
      });
      saveAction({
        action: { ...lastShot },
      });
      setShotLocation(null);
    }
  };

  const timeDifferenceText = currentShot
    ? parseTimeDifference(videoState.playedSeconds, currentShot.createdAt)
    : "";

  const openColorPicker = (target) => {
    setColourPickerTarget(target);
    setShowColourPicker(true);
  };

  const closeColorPicker = () => {
    setColourPickerTarget(null);
    setShowColourPicker(false);
  };

  const getPresetColours = (target) => {
    switch (target) {
      case "team0":
        return [
          ...teams[0].previousColours,
          teams[0].colour,
          teams[0].textColour,
        ].reduce((acc, val) => {
          if (!acc.includes(val)) {
            acc.push(val);
          }
          return acc;
        }, []);
      case "team1":
        return [
          ...teams[1].previousColours,
          teams[1].colour,
          teams[1].textColour,
        ].reduce((acc, val) => {
          if (!acc.includes(val)) {
            acc.push(val);
          }
          return acc;
        }, []);
      case "pitch":
        return ["#5772BB"];
      default:
        return [];
    }
  };

  const presetColours = colourPickerTarget
    ? getPresetColours(colourPickerTarget)
    : 0;

  return (
    <Container>
      <FilterTeams
        teams={teams}
        filterTeamId={filterTeamId}
        setFilterTeamId={setFilterTeamId}
      />
      <FullRow>
        <StatusText>{`Shots with location: ${locatedShots.length}`}</StatusText>
        <StatusText>{`Shots to locate: ${shotsToLocate.length}`}</StatusText>
      </FullRow>
      <ButtonRow>
        {" "}
        <MetaButton
          active={true}
          onClick={() => setReverseSides(!reverseSides)}
        >
          <IconWrapper size={22}>
            <SwitchEndsIcon />
          </IconWrapper>
          <ButtonText>Switch sides</ButtonText>
        </MetaButton>
        <MetaButton onClick={() => setShowHeatMap(!showHeatMap)} active={true}>
          <IconWrapper size={22}>
            <PeekIcon />
          </IconWrapper>
          <ButtonText>{`${showHeatMap ? "Hide" : "Show"} heat map`}</ButtonText>
        </MetaButton>
        <MetaButton
          onClick={() => setShowEditColours(!showEditColours)}
          active={true}
        >
          <IconWrapper size={22}>
            <ColourPickerIcon />
          </IconWrapper>
          <ButtonText>{`${
            showEditColours ? "Hide" : "Edit"
          } colours`}</ButtonText>
        </MetaButton>
      </ButtonRow>
      {showEditColours && (
        <FullRow>
          <LabelText>colours: </LabelText>
          <ColourTagSection>
            <TeamToken team={teams[0]} />
            <ColourTag
              colour={teams[0].shotColour}
              onClick={() => openColorPicker("team0")}
            />
          </ColourTagSection>
          <ColourTagSection>
            <TeamToken team={teams[1]} />
            <ColourTag
              colour={teams[1].shotColour}
              onClick={() => openColorPicker("team1")}
            />
          </ColourTagSection>
          <LabelText>pitch:</LabelText>
          <ColourTagSection>
            <ColourTag
              colour={pitchColour}
              onClick={() => openColorPicker("pitch")}
            />
          </ColourTagSection>
        </FullRow>
      )}

      {currentShot && (
        <CurrentShotRow>
          <PlayerToken
            player={players.find(
              (p) => p.playerId === currentShot.shootingPlayerId
            )}
            teams={teams}
          ></PlayerToken>

          <TimeText>
            {`${currentShot.matchPeriod}: ${convertToMinutes(
              currentShot.matchTimeInPeriod
            )}`}
          </TimeText>

          <MetaButton
            active={true}
            onClick={() => {
              dispatchUiState({
                type: TOGGLE_SHOW_EDIT_ACTION_PANEL,
                payload: {
                  editActionId: currentShot.actionId,
                },
              });
            }}
          >
            <IconWrapper size={22}>
              <EditIcon />
            </IconWrapper>
            <ButtonText>Edit action</ButtonText>
          </MetaButton>
        </CurrentShotRow>
      )}
      <KorfPitchWrapper ref={pitchWrapperRef}>
        <KorfPitchLocator
          action={currentShot}
          pitchSize={pitchSize}
          teams={teams}
          side={side}
          pitchColour={pitchColour}
          shotLocation={shotLocation}
          setShotLocation={setShotLocation}
          setLocationAndSave={setLocationAndSave}
          shots={locatedShots}
          showHeatMap={showHeatMap}
          filterTeamId={filterTeamId}
          players={players}
          dispatchVideoState={dispatchVideoState}
          videoState={videoState}
        />
      </KorfPitchWrapper>

      {showColourPicker && colourPickerTarget && (
        <ColorPickerContainer>
          <CoverClickDiv onClick={closeColorPicker} />
          <PickerWrapper>
            <SketchPicker
              color={pitchColour}
              onChange={(color) =>
                handleColourPickerChange({
                  color,
                  target: colourPickerTarget,
                  dispatchTeams,
                  teams,
                  setMatch,
                  match,
                })
              }
              disableAlpha={true}
              presetColors={presetColours}
            />
          </PickerWrapper>
        </ColorPickerContainer>
      )}
      <VideoFineControls handleSeekTo={handleSeekTo} videoState={videoState} />

      <ButtonRow>
        {showUndoLastShot && (
          <MetaButton
            onClick={() => {
              undoLastShotLocation();
            }}
            active={true}
          >
            <ButtonText>Undo last shot location</ButtonText>
            <IconWrapper size={22} clickable>
              <UndoIcon />
            </IconWrapper>
          </MetaButton>
        )}

        {currentShot && (
          <MetaButton
            onClick={() => {
              setMoveToNowTime(moveToNowTime ? null : videoState.playedSeconds);
            }}
            active={moveToNowTime}
          >
            <ButtonText>
              {moveToNowTime
                ? `Moving shot to: ${parseTimeDifference(
                    videoState.playedSeconds,
                    currentShot.createdAt
                  )}`
                : `Move action to now: ${timeDifferenceText}`}
            </ButtonText>
            <IconWrapper size={22} clickable>
              {moveToNowTime ? <SaveIcon /> : <CancelIcon />}
            </IconWrapper>
          </MetaButton>
        )}
        {showFinishShotLocations && (
          <MetaButton
            onClick={() => {
              const updatedMatch = { ...match, shotLocationsSet: true };
              setMatch(updatedMatch);
              saveMatch({
                match: updatedMatch,
              });
            }}
            active={showFinishShotLocations}
          >
            <ButtonText>Finish</ButtonText>
            <IconWrapper size={22} clickable>
              <SaveIcon />
            </IconWrapper>
          </MetaButton>
        )}
      </ButtonRow>
    </Container>
  );
};

export default ShotsLocations;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  padding: 5px;
  width: 100%;
  position: relative;
  height: 100%;
`;

const CoverClickDiv = styled.div`
  position: fixed;
  top: 0px;
  right: 0px;
  bottom: 0px;
  left: 0px;
  z-index: 1;
`;

const TimeText = styled.div`
  display: flex;
  align-items: center;
  margin-left: 10px;
  margin-right: auto;
`;

const StatusText = styled.div`
  display: flex;
  padding: 5px;
`;

const LabelText = styled.div`
  display: flex;
  padding: 5px;
  margin-left: 5px;
`;

const KorfPitchWrapper = styled.div`
  display: flex;
  width: 100%;
  margin: 0 0 5px 0;
  position: relative;
`;

const FullRow = styled(PanelRow)`
  padding: 5px 0;
`;

const ButtonRow = styled(PanelRow)`
  justify-content: space-between;
`;

const CurrentShotRow = styled(PanelRow)`
  border-top: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  border-left: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  border-right: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  margin-top: 10px;
`;

const ColorPickerContainer = styled.div`
  position: absolute;
`;

const PickerWrapper = styled.div`
  position: absolute;
  z-index: 3001;
  color: white;
  background-color: ${(props) => props.theme.colours.modalContainerBackground};
  border: 1px solid ${(props) => props.theme.colours.headerBottomLine};
`;

const ColourTag = styled.div`
  width: 22px;
  height: 22px;
  margin-left: 10px;
  background-color: ${(props) => props.colour};
  border-radius: 5px;
  border: 1px solid ${(props) => props.theme.colours.lightgray};
  cursor: pointer;
`;

const ColourTagSection = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 10px;
  align-items: center;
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
  opacity: ${(props) => (props.active ? 1 : 0.8)};
  &:active {
    transform: translateY(2px);
  }
  color: ${(props) => props.textColour || props.theme.colours.whiteOpacity60};
  background-color: ${(props) =>
    props.colour || props.theme.colours.blackOpacity60};
  cursor: pointer;
  margin-right: 5px;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
`;
