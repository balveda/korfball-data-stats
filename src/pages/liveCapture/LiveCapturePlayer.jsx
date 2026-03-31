import React, { useState, useRef, useLayoutEffect } from "react";
import styled from "styled-components";

import { Edit } from "@styled-icons/material/Edit";

import CustomIcon from "../../components/common/CustomIcon";
import SpriteIcon from "../../components/common/SpriteIcon";

const LiveCapturePlayer = ({
  player,
  teams,
  handleSetActivePlayer,
  biggestFontSize,
}) => {
  const [iconSize, setIconSize] = useState(25);
  const [sizeOfFont, setSizeOfFont] = useState(null);
  const playerNameCanvasRef = useRef(null);
  const containerRef = useRef(null);
  const containerHeight = containerRef.current
    ? containerRef.current.clientHeight
    : 55;
  const containerWidth = containerRef.current
    ? containerRef.current.clientWidth
    : 55;
  const playerNameRef = useRef(null);
  const team = teams.find((t) => t.teamId === player.teamId);
  const showGenderSection = false;
  const showScoreToken = player.goals > 0;
  const showEditNameControl = false;
  const playerName = player.playerName;

  useLayoutEffect(() => {
    if (containerWidth) {
      if (playerNameCanvasRef.current) {
        playerNameCanvasRef.current.style.height = `${playerNameRef.current.clientHeight}px`;
        playerNameCanvasRef.current.style.width = `${playerNameRef.current.clientWidth}px`;
      }
      const ctx = playerNameCanvasRef.current.getContext("2d");
      const newFontSize =
        (9.5 * playerNameRef.current.clientWidth) /
        ctx.measureText(playerName).width;
      setSizeOfFont(
        newFontSize > biggestFontSize ? biggestFontSize : newFontSize
      );
      setIconSize((containerHeight * 2) / 3);
    }
  }, [containerHeight, playerName, containerWidth, biggestFontSize]);

  return (
    <Container ref={containerRef} height={biggestFontSize * 1.5}>
      {showGenderSection && (
        <GenderIconWrapper playerGender={player.playerGender}>
          {player.playerGender === "male" && (
            <CustomIcon
              iconType="male"
              height={iconSize}
              width={iconSize * 0.7}
              color="white"
              margin={0}
            />
          )}
          {player.playerGender === "female" && (
            <CustomIcon
              iconType="female"
              height={iconSize}
              width={iconSize * 0.7}
              color="white"
              margin={0}
            />
          )}
        </GenderIconWrapper>
      )}
      <PlayerWrapper
        colour={player.textColour}
        height={containerRef.current?.offsetHeight}
        offsetRight={iconSize}
      >
        <LogoWrapper>
          <SpriteIcon item={team} height={(iconSize * 2) / 3} />
        </LogoWrapper>

        {(!!player.shirtInteger || player.shirtInteger === 0) && (
          <ShirtNumber
            backgroundColour={team.colour}
            textColour={team.textColour}
            width={iconSize}
          >
            {player.shirtInteger}
          </ShirtNumber>
        )}
        <PlayerNameWrapper
          height={containerRef?.current?.clientHeight}
          sizeOfFont={30}
          ref={playerNameRef}
          clickable={true}
        >
          <PlayerNameCanvas ref={playerNameCanvasRef} />
          {sizeOfFont > 0 && (
            <PlayerName sizeOfFont={sizeOfFont}>{playerName}</PlayerName>
          )}
        </PlayerNameWrapper>
      </PlayerWrapper>

      {showScoreToken && (
        <ScoreToken
          colour={team.colour}
          textColour={team.textColour}
          top={containerHeight / 2 - (iconSize * 4) / 8}
          size={iconSize}
        >
          {player.goals}
        </ScoreToken>
      )}
      {showScoreToken && (
        <ScoreTokenWithColours
          colour={team.colour}
          textColour={team.textColour}
          top={containerHeight / 2 - (iconSize * 4) / 8}
          size={iconSize}
        >
          {player.goals}
        </ScoreTokenWithColours>
      )}
      {showEditNameControl && (
        <EditIcon onClick={() => handleSetActivePlayer(player)} />
      )}
    </Container>
  );
};

export default LiveCapturePlayer;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  position: relative;
  margin-bottom: 1px;
  width: 100%;
`;

const PlayerWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-right: ${(props) => props.offsetRight}px;
  flex-wrap: nowrap;
  width: 100%;
  flex: 1;
`;

const GenderIconWrapper = styled.div`
  margin-left: -5px;
  display: none;
  color: ${(props) => props.theme.colours.mainColour};
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

const LogoWrapper = styled.div`
  display: flex;
  margin-left: 5px;
`;

const PlayerNameWrapper = styled.div`
  display: flex;
  flex-direction: column;
  padding: 0;
  width: 100%;
  align-items: center;
  justify-content: center;
  position: relative;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  font-size: ${(props) => props.sizeOfFont}px;
  flex: 1;
  height: ${(props) => props.height}px;
  margin-top: auto;
  margin-bottom: auto;
`;

const PlayerName = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;
  white-space: nowrap;
  color: ${(props) => props.theme.colours.mainColour};
  font-size: ${(props) => props.sizeOfFont}px;
`;

const ShirtNumber = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: center;
  margin-right: 4px;
  margin-left: 4px;
  width: ${(props) => props.width}px;
  background-color: ${(props) => props.backgroundColour};
  color: ${(props) => props.textColour};
  border-radius: 3px;
  align-items: center;
  font-weight: bold;
  padding: 4px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text5}px;
  @media (${(props) => props.theme.device.mobileL}) {
    font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  }
`;

const ScoreTokenWithColours = styled.div`
  position: absolute;
  display: flex;
  font-weight: bold;
  font-size: ${(props) => props.theme.commentary.fontSizes.text4}px;
  margin-left: auto;
  border-radius: 50%;
  background-color: ${(props) => props.textColour};
  color: ${(props) => props.colour};
  align-items: center;
  justify-content: center;
  top: ${(props) => props.top}px;
  right: 0;
  height: ${(props) => props.size}px;
  width: ${(props) => props.size}px;
`;

const ScoreToken = styled.div`
  position: absolute;
  display: flex;
  font-weight: bold;
  font-size: ${(props) => props.theme.commentary.fontSizes.text4}px;
  margin-left: auto;
  align-items: center;
  justify-content: center;
  top: ${(props) => props.top}px;
  right: 0;
  height: ${(props) => props.size}px;
  width: ${(props) => props.size}px;
`;

const EditIcon = styled(Edit)`
  cursor: pointer;
  align-item: left;
  height: 35px;
  margin-left: 10px;
  margin-top: 5px;
`;

const PlayerNameCanvas = styled.canvas`
  width: 10px;
  height: 10px;
  position: absolute;
  top: 0;
  left: 0;
`;
