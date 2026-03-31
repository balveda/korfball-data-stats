import React from "react";
import styled from "styled-components";
import { TeamToken } from "components/common/Tokens";

import { labelFormats } from "utils/formatText";

const CommentaryAnalysisDivision = ({
  divisionObject,
  players,
  handleShowPlayer,
  team,
  match,
}) => {
  if (!players.length) return null;
  const { subDivision } = divisionObject;

  const totalGoals = players.reduce((acc, val) => {
    const playerGoals = val.matchesStats
      ? val.matchesStats.reduce((acc, val) => {
          return val.teamId === team.teamId && val.matchId < match.matchId
            ? acc + val.goals
            : acc;
        }, 0)
      : 0;
    return acc + playerGoals;
  }, 0);

  const averageGoals = totalGoals / players.length;
  const totalMatches = players.reduce((acc, val) => {
    const playerMatches = val.matchesStats
      ? val.matchesStats.reduce((acc, val) => {
          return val.teamId === team.teamId && val.matchId < match.matchId
            ? acc + 1
            : acc;
        }, 0)
      : 0;
    return acc + playerMatches;
  }, 0);
  const averageMatches = totalMatches / players.length;

  return (
    <Container showBorder={!subDivision} marginBottomAuto={subDivision}>
      <TopRow>
        <TeamToken team={team} showFullName />
        <Title />
        <StatDiv>G</StatDiv>
        <StatDiv>M</StatDiv>
      </TopRow>
      {players.map((player, index) => {
        const playerTeamObjects = player.matchesStats
          ? player.matchesStats
              .filter((p) => p.teamId === team.teamId)
              .filter((p) => p.matchId < match.matchId)
          : [];
        const goals = playerTeamObjects.reduce((acc, val) => {
          return acc + val.goals;
        }, 0);
        const matches = playerTeamObjects.reduce((acc, val) => {
          return val.timeOnPitch ? acc + 1 : acc;
        }, 0);

        return (
          <PlayerRow key={player.playerId} accent={index % 2 === 0}>
            <PlayerWrapper>
              <PlayerNumber>{player.shirtInteger}</PlayerNumber>
              <PlayerName
                onClick={() => handleShowPlayer({ playerId: player.playerId })}
              >
                {player.playerName}
              </PlayerName>
            </PlayerWrapper>
            {player.highlighted && (
              <>
                <StatDiv />
                <StatDiv>
                  <Indicator />
                </StatDiv>
              </>
            )}
            {!player.highlighted && (
              <>
                <StatDiv>{`${labelFormats.padNumberTo2Spaces(goals)}`}</StatDiv>
                <StatDiv>{`${labelFormats.padNumberTo2Spaces(
                  matches
                )}`}</StatDiv>
              </>
            )}
          </PlayerRow>
        );
      })}
      <StatRow>
        <TextDiv>{`Goals per match ${labelFormats.round2(
          totalGoals / totalMatches
        )}`}</TextDiv>
        <StatDiv>Av:</StatDiv>
        <StatDiv>{`${labelFormats.round0(averageGoals)}`}</StatDiv>
        <StatDiv>{`${labelFormats.round0(averageMatches)}`}</StatDiv>
      </StatRow>
    </Container>
  );
};

export default CommentaryAnalysisDivision;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  width: 100%;

  @media (${(props) => props.theme.device.tablet}) {
    padding: 5px;
    font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  }
`;

const PlayerRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 5px 10px;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
`;

const StatRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 5px 10px;
`;

const TopRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;
  padding: 5px;
`;

const Title = styled.div`
  display: flex;
  margin: 2px 0 0 auto;
  text-transform: uppercase;
`;

const PlayerWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-left: 5px;
  margin-right: auto;
  flex-wrap: nowrap;
  user-select: none;
  overflow: hidden;
  padding: 5px;
`;

const PlayerName = styled.div`
  align-items: center;
  cursor: pointer;
  margin-left: 5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
`;

const PlayerNumber = styled.div`
  display: flex;
  align-items: center;
  width: 20px;
  justify-content: right;
`;

const Indicator = styled.div`
  display: flex;
  margin-left: auto;
  padding: 5px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background-color: ${(props) => props.theme.commentary.colours.mainTextColour};
`;

const StatDiv = styled.div`
  display: flex;
  width: 60px;
  justify-content: flex-end;
  white-space: nowrap;
  align-items: center;
`;

const TextDiv = styled.div`
  display: flex;
  margin-right: auto;
`;
