import React from "react";
import styled from "styled-components";

const PitchDivision = ({
  side,
  pitchSize,
  pitchColour,
  showFullLines = false,
}) => {
  if (!pitchSize) return null;
  const circlesRadius = pitchSize / 4 / 2;
  const korfWidth = pitchSize / 50;
  const lineWidth = pitchSize / 200;
  const metersToPixels = (meters) => meters * (pitchSize / 20);
  const circlesColour = pitchColour;
  const lineColour = "white";

  return (
    <PitchWrapper
      height={`${pitchSize}px`}
      width={`${pitchSize}px`}
      transform={side ? (side === "left" ? `rotate(90)` : `rotate(270)`) : null}
      pitchColour={pitchColour}
    >
      <g opacity={1}>
        {showFullLines && (
          <>
            <circle
              cx={pitchSize / 2}
              cy={(pitchSize * 2) / 3}
              r={circlesRadius}
              fill={circlesColour}
              stroke={lineColour}
              strokeWidth={lineWidth}
            />
            <rect
              x={pitchSize / 2 - pitchSize / 4 / 2}
              y={(pitchSize * 2) / 3 - pitchSize / 10}
              width={pitchSize / 4 - 1}
              height={pitchSize / 4 / 2}
              fill={circlesColour}
              strokeDasharray={`0, ${pitchSize / 4}, ${pitchSize / 4 / 2} 0`}
              stroke={lineColour}
              strokeWidth={lineWidth}
            />
          </>
        )}
        <circle
          cx={pitchSize / 2}
          cy={(pitchSize * 2) / 3 - metersToPixels(2.5)}
          r={circlesRadius - 1}
          fill={circlesColour}
          stroke={lineColour}
          strokeWidth={lineWidth}
        />
        <circle
          cx={pitchSize / 2}
          cy={(pitchSize * 2) / 3 - korfWidth}
          r={korfWidth}
          fill="none"
          stroke="yellow"
          strokeWidth={lineWidth}
        />
        <circle
          cx={pitchSize / 2}
          cy={(pitchSize * 2) / 3}
          r={korfWidth / 3}
          fill="yellow"
        />
        <rect
          x={pitchSize / 2 - 2}
          y={(pitchSize * 2) / 3 - metersToPixels(2.5)}
          width={4}
          height={2}
          fill={lineColour}
        />
      </g>
    </PitchWrapper>
  );
};

export default PitchDivision;

const PitchWrapper = styled.svg`
  position: relative;
  border: 2px solid white;
  fill: green;
  background-color: ${(props) => props.pitchColour};
`;
