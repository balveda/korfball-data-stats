import React, { useState, useRef } from "react";
import styled from "styled-components";

import { TeamToken } from "../common/Tokens";

import PitchDivision from "./PitchDivision";
import KorfPitchHeatMap from "./KorfPitchHeatMap";

const KorfPitchLocator = ({
  shots,
  teams,
  side,
  pitchColour,
  shotLocation,
  setShotLocation,
  setLocationAndSave,
  pitchSize,
  showHeatMap,
  action,
  filterTeamId,
  players,
  dispatchVideoState,
  videoState,
}) => {
  const teamId = action ? action.attackTeamId : null;
  const pitchRef = useRef();
  const height = pitchSize;
  const [location, setLocation] = useState({
    x: 20,
    y: 20,
    distanceToKorf: 50,
  });

  const korf =
    side === "left"
      ? {
          x: height / 3,
          y: height / 2,
        }
      : {
          x: (pitchSize * 2) / 3,
          y: pitchSize / 2,
        };

  const pixelsToMeters = (pixels) => pixels / ((pitchSize / 400) * 20);

  const pitchPosition = pitchRef?.current
    ? pitchRef.current.getBoundingClientRect()
    : null;

  const getLocationFromEvent = (e) => {
    if (!pitchPosition) {
      return;
    }
    const position = {
      x: e.clientX - pitchPosition.left,
      y: e.clientY - pitchPosition.top,
    };
    const distanceToKorf = pixelsToMeters(
      Math.sqrt((position.x - korf.x) ** 2 + (position.y - korf.y) ** 2)
    );
    position.distanceToKorf = (parseInt(distanceToKorf * 10, 10) / 10).toFixed(
      1
    );
    return position;
  };

  const reportPitchLocation = (e) => {
    setLocation(getLocationFromEvent(e));
  };

  const handleSetShotLocation = (e) => {
    const shotLocation = getLocationFromEvent(e);
    if (shotLocation) {
      setShotLocation(shotLocation);
    }
  };

  const handleDoubleClick = (e) => {
    const shotLocation = getLocationFromEvent(e);
    if (shotLocation) {
      setLocationAndSave({ shotLocation });
    }
  };

  const onMouseLeave = () => {
    setLocation(null);
  };

  return (
    <PitchWrapper
      height={pitchSize}
      width={pitchSize}
      onMouseMove={reportPitchLocation}
      onMouseDown={handleSetShotLocation}
      onMouseLeave={onMouseLeave}
      onDoubleClick={handleDoubleClick}
      pitchColour={pitchColour}
      ref={pitchRef}
    >
      <PitchDivision
        pitchSize={pitchSize}
        side={side}
        pitchColour={pitchColour}
        showFullLines={true}
      />
      {showHeatMap && (
        <KorfPitchHeatMap
          shots={shots.filter(
            (s) => !filterTeamId || s.attackTeamId === filterTeamId
          )}
          teams={teams}
          pitchSize={pitchSize}
          side={side}
          players={players}
          dispatchVideoState={dispatchVideoState}
          videoState={videoState}
          allowPlayFromShot={false}
        />
      )}
      <TeamDiv>
        <TeamWrapper side={side}>
          <TeamToken
            team={teams.find((t) => t.teamId === teamId)}
            height={32}
            fontSize={22}
          />
        </TeamWrapper>
      </TeamDiv>
      <SVGWrapper>
        <svg width={pitchSize} height={pitchSize} fill="none">
          {location && (
            <text x={location.x + 10} y={location.y + 10}>
              {`${location.distanceToKorf}m`}
            </text>
          )}
          {location && (
            <path
              strokeDasharray="5,5"
              d={`M${korf.x} ${korf.y} L${location.x} ${location.y}`}
              fill={"black"}
              stroke={"black"}
              strokeWidth={2}
              opacity={0.5}
            />
          )}
          {location && (
            <circle cx={location.x} cy={location.y} r={5} fill={"black"} />
          )}
          {location && (
            <circle cx={location.x} cy={location.y} r={4} fill={"gray"} />
          )}
          {shotLocation && (
            <text x={shotLocation.x + 10} y={shotLocation.y + 10} fill="white">
              {`${shotLocation.distanceToKorf}m`}
            </text>
          )}
          {shotLocation && (
            <path
              strokeDasharray="5,5"
              d={`M${korf.x} ${korf.y} L${shotLocation.x} ${shotLocation.y}`}
              fill={"white"}
              stroke={"white"}
              strokeWidth={2}
            />
          )}
          {shotLocation && (
            <circle
              cx={shotLocation.x}
              cy={shotLocation.y}
              r={5}
              fill={"black"}
            />
          )}
          {shotLocation && (
            <circle
              cx={shotLocation.x}
              cy={shotLocation.y}
              r={4}
              fill={"white"}
            />
          )}
        </svg>
      </SVGWrapper>
    </PitchWrapper>
  );
};

export default KorfPitchLocator;

const PitchWrapper = styled.div`
  display: flex;
  height: ${(props) => props.height}px;
  width: ${(props) => props.width}px;
  margin: auto;
`;

const TeamDiv = styled.div`
  position: absolute;
  top: 5px;
  left: 0;
  right: 0;
  bottom: 30px;
  display: flex;
`;

const TeamWrapper = styled.div`
  margin-left: ${(props) => (props.side === "right" ? "auto" : "5px")};
  margin-right: ${(props) => (props.side === "left" ? "auto" : "5px")};
`;

const SVGWrapper = styled.div`
  display: flex;
  position: absolute;
`;
