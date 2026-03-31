import React from "react";
import styled from "styled-components";

import { TeamToken } from "../../common/Tokens";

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
    .join(" ");
}
const PlayerInput = ({ player, teams }) => {
  const team = teams.find((t) => t.teamId === player.teamId);
  const showGenderIcon = true;

  const playerNameArray = titleCase(player.playerName)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(" ")
    .splice(0, 4);

  const playerName = playerNameArray.join(
    playerNameArray.length === 2 ? "\n" : " "
  );

  const nameFontSize = (nameText) => {
    const nameArray = nameText.split(/\n| /);
    const longestNameLetters = nameArray.reduce((acc, val) => {
      return val.length > acc ? val.length : acc;
    }, 0);
    return longestNameLetters < 12 &&
      playerNameArray.length < 4 &&
      playerName.length < 20
      ? 15
      : 12;
  };

  return (
    <Container colour={team.colour} textColour={team.textColour}>
      <PlayerName fontSize={nameFontSize(playerName)}>{playerName}</PlayerName>
      {player.shirtNumber && <PlayerNumber>{player.shirtNumber}</PlayerNumber>}
      <TeamToken team={team} height={16} fontSize={14} />
      {showGenderIcon && (
        <GenderIconWrapper
          colour={team.colour}
          textColour={team.textColour}
          left={player.playerGender === "female"}
        >
          {player.playerGender.charAt(0)}
        </GenderIconWrapper>
      )}
    </Container>
  );
};

export default PlayerInput;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  border-radius: 7px;
  background-color: ${(props) => (props.colour ? props.colour : "white")};
  color: ${(props) => (props.textColour ? props.textColour : "black")};
  align-items: center;
  cursor: pointer;
  position: relative;
  justify-content: center;
  font-size: 12px;
  margin: 4px;
  padding-bottom: 2px;
`;

const GenderIconWrapper = styled.div`
  position: absolute;
  display: flex;
  justify-content: center;
  top: -5px;
  ${(props) => props.left && `left: -8px;`};
  ${(props) => !props.left && `right: -8px;`};
  width: 16px;
  height: 16px;
  align-items: center;
  background-color: ${(props) => props.textColour};
  color: ${(props) => props.colour};
  border-radius: 5px;
  z-index: 101;
  font-weight: bold;
  border-radius: 50%;
  text-transform: uppercase;
`;

const PlayerNumber = styled.div`
  display: flex;
  margin: auto;
  font-size: ${(props) => props.theme.wizzard.playerNumberFontSize}px;
  user-select: none;
`;

const PlayerName = styled.div`
  display: flex;
  flex-direction: column;
  word-wrap: break-word;
  font-size: ${(props) => props.fontSize}px;
  text-align: center;
  width: 100%;
  margin: 4px 0 2px 0;
  padding: 4px;
  user-select: none;
  white-space: pre-line;
  line-height: 1.2;
`;
