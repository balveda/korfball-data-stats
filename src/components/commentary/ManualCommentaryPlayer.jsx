import React, { useState, useRef, useLayoutEffect } from "react";
import styled, { useTheme } from "styled-components";

import { nanoid } from "nanoid";

import { Edit } from "@styled-icons/material/Edit";
import { Delete } from "@styled-icons/material/Delete";
import { DragIndicator } from "@styled-icons/material/DragIndicator";

import CustomIcon from "../common/CustomIcon";
import SpriteIcon from "../common/SpriteIcon";
import { SAVE_SUB_ACTION } from "hooks/commentary/commentaryDataTypes";

function titleCase(str) {
  const doNoChange = ["den", "de", "der", "van"];
  return str
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .split(" ")
    .map(function (word) {
      return doNoChange.includes(word)
        ? word
        : word.replace(word[0], word[0].toUpperCase());
    })
    .join(" ")
    .split("-")
    .map(function (word) {
      return doNoChange.includes(word)
        ? word
        : word.replace(word[0], word[0].toUpperCase());
    })
    .join("-");
}

const ManualCommentaryPlayer = ({
  modalSubType,
  isModalHeaderPlayer,
  player,
  teams,
  pendingSub,
  handleSetPendingSub,
  showInputControls,
  handleSetActivePlayer,
  showFullScreen,
  handleDeletePlayer,
  commentaryData,
  handleShowPlayer,
  showTeamColours,
  isSubDivision,
  divisionObjects,
  dispatchCommentaryData,
  handleSavePlayer,
}) => {
  const [iconSize, setIconSize] = useState(25);
  const [sizeOfFont, setSizeOfFont] = useState(30);
  const containerRef = useRef(null);
  const playerNameRef = useRef(null);
  const playerNameCanvasRef = useRef(null);
  const currentTheme = useTheme();
  const team = teams.find((t) => t.teamId === player.teamId);
  const playerRole = player.divisionLabel.substring(4, 5);
  const subPlayer = playerRole === "S";

  const showDragIndicator = showInputControls;

  const showSubInControls =
    (isSubDivision || pendingSub?.playerOutDivisionLabel) &&
    !isModalHeaderPlayer &&
    (modalSubType === "subIn" ||
      (!modalSubType && showInputControls && isSubDivision));
  const showSubIntoAttackControl =
    showSubInControls &&
    (pendingSub?.playerOutDivisionLabel.charAt(4) === "A" ||
      (divisionObjects &&
        divisionObjects.reduce((acc, val) => {
          return val.teamId === player.teamId &&
            val.divisionRole === "attack" &&
            val[`${player.playerGender}PlayersCount`] < 2
            ? true
            : acc;
        }, false)));

  const showSubIntoDefenceControl =
    showSubInControls &&
    (pendingSub?.playerOutDivisionLabel.charAt(4) === "D" ||
      (divisionObjects &&
        divisionObjects.reduce((acc, val) => {
          return val.teamId === player.teamId &&
            val.divisionRole === "defence" &&
            val[`${player.playerGender}PlayersCount`] < 2
            ? true
            : acc;
        }, false)));

  const showSubOutControl =
    !isModalHeaderPlayer &&
    (modalSubType === "subOut" ||
      (!modalSubType && showInputControls && !isSubDivision));

  const showDeleteControl = !pendingSub && subPlayer && showInputControls;
  const showGenderSection = showInputControls || commentaryData.showGenderIcons;
  const showScoreToken = !pendingSub && !showInputControls && player.goals > 0;
  const showEditNameControl = !pendingSub && showInputControls;
  const playerName = titleCase(player.playerName);

  useLayoutEffect(() => {
    const containerHeight = containerRef.current.offsetHeight;

    if (playerNameCanvasRef.current) {
      playerNameCanvasRef.current.style.height = `${playerNameRef.current.offsetHeight}px`;
      playerNameCanvasRef.current.style.width = `${playerNameRef.current.clientWidth}px`;
      playerNameRef.current.style.top = `${
        playerNameRef.current.offsetHeight / 5
      }px`;
    }

    const ctx = playerNameCanvasRef.current.getContext("2d");
    const newFontSize =
      (10 * playerNameRef.current.offsetWidth) /
      ctx.measureText(playerName).width;
    setSizeOfFont(newFontSize > 25 ? 25 : newFontSize);
    setIconSize(containerHeight / 3);
  }, [playerName]);

  const handlePlayerDoubleClick = () => {
    if (!pendingSub && playerRole !== "S") {
      handleSetPendingSub({
        playerOutId: player.playerId,
        playerOutDivisionLabel: player.divisionLabel,
      });
    }
  };

  const handleMoveToDivision = (targetDivision) => {
    if (pendingSub) {
      handleSetPendingSub({ ...pendingSub, playerInId: player.playerId });
    } else {
      const divisionLabel = `${player.divisionLabel.substring(
        0,
        4
      )}${targetDivision}`;
      handleSavePlayer({
        ...player,
        divisionLabel,
      });
      dispatchCommentaryData({
        type: SAVE_SUB_ACTION,
        payload: {
          subAction: {
            playerInId: player.playerId,
            actionId: nanoid(),
            actionType: "subAction",
            matchId: player.matchId,
            targetDivision: divisionLabel,
          },
        },
      });
    }
  };

  return (
    <Container
      ref={containerRef}
      showFullScreen={showFullScreen}
      hideBorder={true}
      onDoubleClick={handlePlayerDoubleClick}
      showInputControls={showInputControls}
    >
      {showDragIndicator && <DragIndicatorIcon />}
      {showGenderSection && (
        <GenderIconWrapper playerGender={player.playerGender}>
          {player.playerGender === "male" && (
            <CustomIcon
              iconType="male"
              height={currentTheme.commentary.fontSizes.text1 * 1}
              width={currentTheme.commentary.fontSizes.text1 * 0.7}
              color="white"
              margin={0}
            />
          )}
          {player.playerGender === "female" && (
            <CustomIcon
              iconType="female"
              height={currentTheme.commentary.fontSizes.text1 * 1}
              width={currentTheme.commentary.fontSizes.text1 * 0.7}
              color="white"
              margin={0}
            />
          )}
        </GenderIconWrapper>
      )}
      <PlayerWrapper colour={player.textColour}>
        {commentaryData.showTeamLogos && (
          <LogoWrapper>
            <SpriteIcon item={team} height={(iconSize * 3) / 2} />
          </LogoWrapper>
        )}
        {(!!player.shirtInteger || player.shirtInteger === 0) && (
          <ShirtNumber
            backgroundColour={showTeamColours ? team.colour : null}
            textColour={showTeamColours ? team.textColour : null}
          >
            {player.shirtInteger}
          </ShirtNumber>
        )}
        <PlayerNameWrapper
          sizeOfFont={sizeOfFont}
          ref={playerNameRef}
          clickable={!showFullScreen && handleShowPlayer}
          onClick={() => {
            if (!showFullScreen && handleShowPlayer) {
              handleShowPlayer({ playerId: player.playerId });
            }
          }}
        >
          <PlayerNameCanvas ref={playerNameCanvasRef} />
          <PlayerName>{playerName}</PlayerName>
        </PlayerNameWrapper>
      </PlayerWrapper>
      {showScoreToken && (
        <ScoreToken colour={team.colour} textColour={team.textColour}>
          {player.goals}
        </ScoreToken>
      )}
      {showSubOutControl && (
        <SubIconText
          wider
          onClick={() =>
            handleSetPendingSub({
              playerOutId: player.playerId,
              playerOutDivisionLabel: player.divisionLabel,
            })
          }
        >
          ⤤
        </SubIconText>
      )}
      {showSubInControls && (
        <SubInWrapper>
          {showSubIntoAttackControl && (
            <>
              <SubIconText
                onClick={() => {
                  handleMoveToDivision("A");
                }}
              >
                ⤣A
              </SubIconText>
            </>
          )}
          {showSubIntoDefenceControl && (
            <SubIconText
              onClick={() => {
                handleMoveToDivision("D");
              }}
            >
              ⤣D
            </SubIconText>
          )}
        </SubInWrapper>
      )}
      {showDeleteControl && (
        <DeleteIcon onClick={() => handleDeletePlayer(player)} />
      )}
      {showEditNameControl && (
        <EditIcon onClick={() => handleSetActivePlayer(player)} />
      )}
    </Container>
  );
};

export default ManualCommentaryPlayer;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text1}px;
  border-radius: ${(props) => props.borderRadius}px;
  color: ${(props) => props.theme.colours.mainColour};
  border-bottom: 1px solid ${(props) => props.theme.colours.mainColour};
  width: 100%;
  position: relative;
  height: ${(props) => props.theme.commentary.fontSizes.text1 * 1.6}px;
  padding: 4px 4px;
  margin-bottom: 1px;
`;

const PlayerWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 5px 4px;
  flex-wrap: nowrap;
  margin-right: auto;
  width: 100%;
  ${"" /* overflow: hidden; */}
  height: ${(props) => props.theme.commentary.fontSizes.text1 * 1.6 - 10}px;
`;

const GenderIconWrapper = styled.div`
  margin-left: -5px;
  display: none;
  color: ${(props) => props.theme.colours.mainColour};
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
  opacity: 0.7;
`;

const LogoWrapper = styled.div`
  display: none;
  margin-left: 5px;
  margin-right: 5px;
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

const PlayerNameWrapper = styled.div`
  display: flex;
  flex-direction: column;
  padding: 0;
  width: 100%;
  align-items: center;
  position: relative;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  height: ${(props) => props.theme.commentary.fontSizes.text1 * 1.6 - 10}px;
  font-size: ${(props) => props.sizeOfFont}px;
`;

const PlayerNameCanvas = styled.canvas`
  width: 10px;
  height: 10px;
  position: absolute;
  top: 0;
  left: 0;
`;

const PlayerName = styled.div`
  display: flex;
  position: absolute;
  top: 0;
  left: 0;
  flex-direction: row;
  align-items: center;
  width: 100%;
  white-space: nowrap;
  font-weight: bold;
  color: ${(props) => props.theme.colours.mainColour};
`;

const ShirtNumber = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: center;
  margin: 0 10px 0 5px;
  width: ${(props) => props.theme.commentary.fontSizes.text1 * 1.5}px;
  height: ${(props) => props.theme.commentary.fontSizes.text1}px;
  background-color: ${(props) => props.backgroundColour};
  color: ${(props) => props.textColour};
  border-radius: 3px;
  align-items: center;
  font-weight: bold;
  padding: 0 2px;
`;

const ScoreToken = styled.div`
  position: absolute;
  display: flex;
  font-weight: bold;
  ${"" /* font-size: ${(props) => props.theme.commentary.fontSizes.text2}px; */}
  margin-left: auto;
  border-radius: 50%;
  background-color: ${(props) => props.textColour};
  color: ${(props) => props.colour};
  align-items: center;
  justify-content: center;
  z-index: 10;
  top: ${(props) => props.theme.commentary.fontSizes.text2 / 4}px;
  right: -${(props) => props.theme.commentary.fontSizes.text2 / 2}px;
  height: ${(props) => props.theme.commentary.fontSizes.text4 * 1.2}px;
  width: ${(props) => props.theme.commentary.fontSizes.text4 * 1.2}px;
  @media (${(props) => props.theme.device.tablet}) {
    height: ${(props) => props.theme.commentary.fontSizes.text4 * 1.1}px;
    width: ${(props) => props.theme.commentary.fontSizes.text4 * 1.1}px;
    top: ${(props) => props.theme.commentary.fontSizes.text4 / 3}px;
    right: -${(props) => props.theme.commentary.fontSizes.text4 / 2}px;
  }
`;

const SubInWrapper = styled.div`
  display: flex;
  align-items: center;
`;

const SubIconText = styled.div`
  border-radius: 3px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  font-size: ${(props) => props.theme.commentary.fontSizes.text9}px;
  padding: ${(props) => (props.wider ? "2px 4px" : "2px")};
  margin-left: 5px;
  cursor: pointer;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
    background: ${(props) =>
      props.colour || props.theme.colours.blackOpacity80};
    color: ${(props) => props.textColour || props.theme.colours.whiteOpacity80};
  }
`;

const EditIcon = styled(Edit)`
  cursor: pointer;
  align-item: left;
  height: 35px;
  margin-left: 5px;
  opacity: 0.7;
  &:hover {
    opacity: 1;
  }
`;

const DeleteIcon = styled(Delete)`
  cursor: pointer;
  align-item: left;
  height: 35px;
  margin-left: 5px;
  opacity: 0.7;
  &:hover {
    opacity: 1;
  }
`;

const DragIndicatorIcon = styled(DragIndicator)`
  cursor: pointer;
  align-item: left;
  height: 35px;
  opacity: 0.7;
  &:hover {
    opacity: 1;
  }
`;
