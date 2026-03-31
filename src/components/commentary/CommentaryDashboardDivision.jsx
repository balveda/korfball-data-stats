import React from 'react';
import styled from 'styled-components';
import { TeamToken } from 'components/common/Tokens';

import { formatPlayerPitchTime } from 'utils/formatText';

const percentage0 = (d) => (!isNaN(d) ? `${parseInt(d * 100, 10)}%` : '-');

const CommentaryDashboardDivision = ({
  divisionObject,
  players,
  showPlayersInDivision,
  handleShowPlayer,
  actions,
}) => {
  const { title, phase, teamId, team, subDivision, functions } = divisionObject;
  const phaseFromActions = actions.reduce((acc, val) => {
    return val.phase;
  }, 0);

  players.map((player) => {
    if (!subDivision) {
      player.divisionData =
        player[phase === 0 ? 'firstAttackData' : 'firstDefenceData'];
    } else {
      if (player.firstAttackData) {
        player.divisionData = { goals: player.firstAttackData.goals };
      } else {
        if (player.firstDefence) {
          player.divisionData = { goals: player.firstDefence.goals };
        } else {
          player.divisionData = { goals: null };
        }
      }
    }
    player.onPitchEitherDivision =
      player.firstAttackData?.onPitch || player.firstDefenceData?.onPitch;
    if (!showPlayersInDivision && !player.onPitchEitherDivision) {
      let totalGoals = 0;
      if (player.firstAttackData) {
        totalGoals += player.firstAttackData.goals;
      }
      if (player.firstDefenceData) {
        totalGoals += player.firstDefenceData.goals;
      }

      player.divisionData = {
        goals: totalGoals,
      };
    }
    return player;
  });

  const displayPlayers = !subDivision
    ? players
        .filter((p) => p.teamId === teamId)
        .filter(
          (p) =>
            (phase === 0 && p.firstAttackData) ||
            (phase === 1 && p.firstDefenceData),
        )
        .filter((p) => p.divisionData.onPitch || showPlayersInDivision)
        .sort((a, b) => (a.divisionData.goals > b.divisionData.goals ? -1 : 1))
    : players
        .filter((p) => p.teamId === teamId)
        .filter((p) => !showPlayersInDivision && !p.onPitchEitherDivision);

  const maleGoals = players
    .filter((p) => p.teamId === teamId && p.divisionData)
    .reduce((acc, val) => {
      return val.playerGender === 'male' && val.divisionData?.goals
        ? acc + val.divisionData.goals
        : acc;
    }, 0);

  const femaleGoals = players
    .filter((p) => p.teamId === teamId && p.divisionData)
    .reduce((acc, val) => {
      return val.playerGender === 'female' && val.divisionData?.goals
        ? acc + val.divisionData.goals
        : acc;
    }, 0);

  let goalsString = '';
  let goalsPercentage = '';
  let timeString = '';
  let timePercentage = '';

  switch (phase) {
    case 0: {
      goalsString = `Goals: ${team.firstAttackGoals}`;
      goalsPercentage = team.firstAttackGoals
        ? ` / ${percentage0(
            team.firstAttackGoals /
              (team.firstAttackGoals + team.firstDefenceGoals),
          )}`
        : null;
      timeString = `Time: ${formatPlayerPitchTime(team.firstAttackMatchTime)}`;
      timePercentage = team.firstAttackMatchTime
        ? ` / ${percentage0(
            team.firstAttackMatchTime /
              (team.firstAttackMatchTime + team.firstDefenceMatchTime),
          )}`
        : '';

      break;
    }
    case 1: {
      goalsString = `Goals: ${team.firstDefenceGoals}`;
      goalsPercentage = team.firstDefenceGoals
        ? ` / ${percentage0(
            team.firstDefenceGoals /
              (team.firstAttackGoals + team.firstDefenceGoals),
          )}`
        : null;
      timeString = `Time: ${formatPlayerPitchTime(team.firstDefenceMatchTime)}`;
      timePercentage = team.firstDefenceMatchTime
        ? ` / ${percentage0(
            team.firstDefenceMatchTime /
              (team.firstAttackMatchTime + team.firstDefenceMatchTime),
          )}`
        : null;
    }
  }

  const maleGoalsString = `Male: ${maleGoals}`;
  const maleGoalsPercentage = ` / ${percentage0(
    maleGoals / (maleGoals + femaleGoals),
  )}`;
  const femaleGoalsString = `Female: ${femaleGoals}`;
  const femaleGoalsPercentage = ` / ${percentage0(
    femaleGoals / (maleGoals + femaleGoals),
  )}`;

  return (
    <Container>
      <TopRow>
        <TeamToken team={team} showFullName />
        <Title>
          {functions ? functions.getTitle({ phase, phaseFromActions }) : title}
        </Title>
      </TopRow>

      {displayPlayers.map((player, index) => {
        return (
          <PlayerRow
            key={player.playerId}
            accent={index % 2 === 0}
            fade={subDivision || !player.divisionData?.onPitch}
          >
            <PlayerWrapper>
              <PlayerNumber>{player.shirtInteger}</PlayerNumber>
              <PlayerName
                onClick={() => handleShowPlayer({ playerId: player.playerId })}
              >
                {player.playerName}
              </PlayerName>
            </PlayerWrapper>{' '}
            <StatDiv>{player.divisionData.goals}</StatDiv>
            {!subDivision && (
              <MatchTimeDiv>
                {formatPlayerPitchTime(player.divisionData.matchTime)}
              </MatchTimeDiv>
            )}
          </PlayerRow>
        );
      })}
      {!subDivision && (
        <>
          <StatRow>
            <TopStatDiv>{`${goalsString}${
              goalsPercentage ? goalsPercentage : ''
            }`}</TopStatDiv>
            <TopStatDiv>{`${timeString}${
              timePercentage ? timePercentage : ''
            }`}</TopStatDiv>
          </StatRow>
          <StatRow>
            <TopStatDiv>{`${maleGoalsString}${
              maleGoals ? maleGoalsPercentage : ''
            }`}</TopStatDiv>
            <TopStatDiv>{`${femaleGoalsString}${
              femaleGoals ? femaleGoalsPercentage : ''
            }`}</TopStatDiv>
          </StatRow>
        </>
      )}
    </Container>
  );
};

export default CommentaryDashboardDivision;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  padding-right: 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  width: 100%;
  margin: 5px;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: column;
    margin: 10px auto;
    width: 45%;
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
  opacity: ${(props) => (props.fade ? 0.5 : 1)};
`;

const TopRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;
  padding: 5px;
`;

const StatRow = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
`;

const TopStatDiv = styled.div`
  display: flex;
  align-items: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  text-transform: uppercase;
  padding: 5px 10px;
`;

const StatDiv = styled.div`
  display: flex;
  align-items: center;
  margin-left: 10px;
  width: 40px;
  justify-content: right;
`;

const MatchTimeDiv = styled.div`
  display: flex;
  align-items: center;
  margin-left: 10px;
  width: 40px;
  justify-content: right;
  opacity: 0.8;
  font-size: ${(props) => props.theme.commentary.fontSizes.text9}px;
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
  user-select: none;
  overflow: hidden;
`;

const PlayerName = styled.div`
  display: flex;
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
