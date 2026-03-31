import React, { useState, useRef, useLayoutEffect } from "react";
import styled from "styled-components";

import { PlayerToken } from "./common/Tokens";
import { PlayCircleOutline as PlayIcon } from "@styled-icons/material/PlayCircleOutline";

const metersToPixels = (meters, pitchSize) => meters * (pitchSize / 20);

const getTooltipPosition = ({ shotLocation, pitchSize }) => {
  return {
    x: metersToPixels(shotLocation.x, pitchSize) + pitchSize / 2,
    y: (pitchSize * 2) / 3 - metersToPixels(shotLocation.y, pitchSize),
  };
};

const TooltipContents = ({
  teams,
  players,
  hoveredShot,
  tooltipPosition,
  pitchSize,
  selectedShot,
  allowPlayFromShot,
  handlePlayFromShot,
}) => {
  const wrapperRef = useRef();
  const [tooltipWidth, setTooltipWidth] = useState();
  const { x, y } = tooltipPosition;
  const top = y < 70 ? y + 10 : y - 40;
  useLayoutEffect(() => {
    if (wrapperRef.current) {
      setTooltipWidth(wrapperRef.current.getBoundingClientRect().width);
    }
  }, []);
  if (!hoveredShot && !selectedShot) return null;
  let tooltipShot;
  if (
    selectedShot &&
    (!hoveredShot || hoveredShot.actionId === selectedShot.actionId)
  ) {
    tooltipShot = selectedShot;
  } else {
    tooltipShot = hoveredShot;
  }
  const player = players.find(
    (p) => p.playerId === tooltipShot.shootingPlayerId
  );
  let left, right;
  if (tooltipWidth) {
    if (x + tooltipWidth > pitchSize - 5) {
      right = 5;
    } else {
      left = x;
    }
  }

  return (
    <TooltipWrapper top={top} left={left} right={right} ref={wrapperRef}>
      <PlayerToken player={player} teams={teams} />
      {allowPlayFromShot && selectedShot && (
        <PlayIconWrapper
          size={26}
          onClick={() => handlePlayFromShot(selectedShot.actionId)}
        >
          <PlayIcon />
        </PlayIconWrapper>
      )}
    </TooltipWrapper>
  );
};

const KorfPitchHeatMap = ({
  shots,
  teams,
  pitchSize,
  side,
  players,
  allowPlayFromShot,
  videoState,
  handleSeekTo,
}) => {
  const [hoveredShotId, setHoveredShotId] = useState(null);
  const [selectedShotId, setSelectedShotId] = useState(null);
  if (!pitchSize) return null;
  const circlesRadius = pitchSize / 60;

  shots.sort((a, b) => a.goal - b.goal);

  const handleHoveredShot = (shotId) => {
    setHoveredShotId(shotId);
    if (shotId && shotId !== selectedShotId) {
      setSelectedShotId(null);
    }
  };

  const handleSelectedShot = (shotId) => {
    if (allowPlayFromShot) {
      setSelectedShotId(shotId);
    }
  };

  const handlePlayFromShot = (shotId) => {
    if (!shotId || !allowPlayFromShot) return;
    const playFromShot = shots.find((a) => a.actionId === shotId);
    handleSeekTo({
      seekToTime: playFromShot.createdAt - videoState.navigationOffset,
      seekNotification: {
        seekFromTime: videoState.playedSeconds,
        seekToTime: playFromShot.createdAt - videoState.navigationOffset,
        seekRealTime: Date.now(),
        seekType: "playlist",
        seekLabel: "",
      },
    });
  };

  const hoveredShot = shots.find((s) => s.actionId === hoveredShotId);
  const selectedShot = shots.find((s) => s.actionId === selectedShotId);

  const tooltipPosition =
    hoveredShot || selectedShot
      ? getTooltipPosition({
          shotLocation: selectedShot
            ? selectedShot.shotLocation
            : hoveredShot.shotLocation,
          pitchSize,
        })
      : null;

  const onDoubleClickPlayFromShot = (actionId) => {
    if (handleSeekTo) {
      handlePlayFromShot(actionId);
    }
  };

  return (
    <PitchWrapper pitchSize={pitchSize}>
      <PitchSVG
        height={`${pitchSize}px`}
        width={`${pitchSize}px`}
        transform={
          side ? (side === "left" ? `rotate(90)` : `rotate(270)`) : null
        }
        onMouseDown={() => {
          if (!hoveredShotId) {
            setSelectedShotId(null);
          }
        }}
      >
        <g opacity={0.6}>
          {shots.map((shot) => {
            return (
              <circle
                onMouseOver={() => handleHoveredShot(shot.actionId)}
                onMouseDown={() => handleSelectedShot(shot.actionId)}
                onMouseLeave={() => handleHoveredShot(null)}
                onDoubleClick={() => onDoubleClickPlayFromShot(shot.actionId)}
                key={shot.actionId}
                cx={
                  metersToPixels(shot.shotLocation.x, pitchSize) + pitchSize / 2
                }
                cy={
                  (pitchSize * 2) / 3 -
                  metersToPixels(shot.shotLocation.y, pitchSize)
                }
                r={
                  shot.actionId === hoveredShotId
                    ? circlesRadius * 2
                    : circlesRadius
                }
                fill={
                  teams.find((t) => t.teamId === shot.attackTeamId).shotColour
                }
                strokeWidth="2"
                stroke={
                  shot.goal
                    ? "yellow"
                    : teams.find((t) => t.teamId === shot.attackTeamId)
                        .shotColour
                }
              />
            );
          })}
        </g>
      </PitchSVG>
      {(hoveredShot || selectedShot) && tooltipPosition && (
        <TooltipContents
          hoveredShot={hoveredShot}
          tooltipPosition={tooltipPosition}
          players={players}
          teams={teams}
          pitchSize={pitchSize}
          selectedShot={selectedShot}
          allowPlayFromShot={allowPlayFromShot}
          handlePlayFromShot={handlePlayFromShot}
        />
      )}
    </PitchWrapper>
  );
};

export default KorfPitchHeatMap;

const PitchWrapper = styled.div`
  position: absolute;
  display: flex;
  height: ${(props) => props.pitchSize}px;
  width: ${(props) => props.pitchSize}px;
  margin: auto;
`;

const PitchSVG = styled.svg`
  position: absolute;
`;

const TooltipWrapper = styled.div`
  display: flex;
  position: absolute;
  padding: 3px;
  background-color: ${(props) => props.theme.colours.blackOpacity80};
  top: ${(props) => props.top}px;
  left: ${(props) => props.left}px;
  right: ${(props) => props.right}px;
  color: white;
`;

const PlayIconWrapper = styled.svg`
  display: flex;
  flex-direction: row;
  color: ${(props) => props.theme.colours.menuIconColour};
  &:hover {
    color: ${(props) => props.theme.colours.menuIconHoverColour};
  }
  width: ${(props) => props.size}px;
  height: ${(props) => props.size}px;
  margin: 2px;
  padding: 2px;
  border-radius: 5px;
  cursor: pointer;
`;
