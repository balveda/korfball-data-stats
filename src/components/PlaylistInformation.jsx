import React from "react";
import styled from "styled-components";

import SpriteIcon from "./common/SpriteIcon";
import CustomIcon from "./common/CustomIcon";

import Scoreboard from "./common/StaticScoreboard";

import { convertToMinutes } from "../utils/formatText";

import { getAttackInformation } from "../utils/getAttackInformation";

const PlayerInformation = ({ divisionPlayer, attackActions, team }) => {
  return (
    <Player>
      <SpriteIcon item={team} height={20} />
      <PlayerNumber>{divisionPlayer.shirtInteger}</PlayerNumber>
      <PlayerName>{divisionPlayer.playerName}</PlayerName>
      {attackActions
        .filter((a) => a.shot && a.shootingPlayerId === divisionPlayer.playerId)
        .map((attackAction) => {
          return attackAction.goal ? (
            <CustomIcon
              key={`goal-${attackAction.actionId}`}
              iconType="ball"
              size={15}
              fill="#fff"
              stroke="#000"
            />
          ) : (
            <CustomIcon
              key={`shot-${attackAction.actionId}`}
              iconType={attackAction.actionType}
              size={15}
              fill="#fff"
              stroke="#000"
            />
          );
        })}
      {attackActions.find(
        (a) => a.shot && a.assistPlayerId === divisionPlayer.playerId
      ) && <PlayerBadge>A</PlayerBadge>}
    </Player>
  );
};

const PlaylistInformation = ({
  team,
  actions,
  teams,
  allActions,
  competitions,
  currentMatch,
  currentAction,
  playlistObject,
  players,
  playedSeconds,
}) => {
  // not in use atm
  const homeTeam = currentMatch
    ? teams.find((t) => t.wkTeamId === currentMatch.wkHomeTeamId)
    : null;
  const awayTeam = currentMatch
    ? teams.find((t) => t.wkTeamId === currentMatch.wkAwayTeamId)
    : null;
  const competition = currentMatch
    ? competitions.find((c) => c.competitionId === currentMatch.competitionId)
    : null;
  const attackInformation =
    playlistObject.type === "attacks" && currentAction
      ? getAttackInformation({ currentAction, actions: allActions })
      : null;
  const divisionPlayers =
    players && currentAction
      ? players
          .filter((p) => {
            return attackInformation
              ? attackInformation.attackDivisionPlayers.includes(
                  p.clonePlayerId
                )
              : currentAction.attackDivisionPlayers.includes(p.clonePlayerId);
          })
          .map((player) => {
            const playerLookUp = currentMatch.playerLookUp.find(
              (p) => p.wkPlayerId === player.clonePlayerId
            );
            if (playerLookUp) {
              player.playerId = playerLookUp.playerId;
            }

            return player;
          })
      : null;
  const attackActions =
    allActions && currentAction && playlistObject.type === "attacks"
      ? allActions.filter(
          (a) =>
            a.matchId === currentAction.matchId &&
            a.attackIndex === currentAction.startAttackIndex
        )
      : [currentAction];

  const actionTeam = team
    ? team
    : divisionPlayers && divisionPlayers.length
    ? teams.find((t) => t.wkTeamId === divisionPlayers[0].wkTeamId)
    : null;
  return (
    <Container>
      {currentAction && (
        <CurrentPlayDescription>
          <MatchDescription>
            {competition && (
              <CompetitionHeader>
                <SpriteIcon item={competition} height={22} />
                <HeaderText>{competition.competitionTitle}</HeaderText>
              </CompetitionHeader>
            )}
            {currentMatch && (
              <MatchHeaderDiv>
                {currentAction && (
                  <Scoreboard
                    teams={[homeTeam, awayTeam]}
                    match={currentMatch}
                    actions={actions.filter(
                      (a) =>
                        a.createdAt < playedSeconds &&
                        a.matchId === currentAction.matchId
                    )}
                    videoState={{ playedSeconds }}
                  />
                )}
              </MatchHeaderDiv>
            )}
          </MatchDescription>
          {playlistObject.type === "attacks" && attackInformation && (
            <MatchStats>
              <StatBlock>
                <Label>Duration:</Label>
                <Stat>
                  {convertToMinutes(attackInformation.attackDuration)}
                </Stat>
              </StatBlock>
              <StatBlock>
                <Label>Number of shots:</Label>
                <Stat>{attackInformation.numberOfShots}</Stat>
              </StatBlock>
              {attackInformation.numberOfChangesOfPossession > 0 && (
                <StatBlock>
                  <Label>Changes in possession:</Label>
                  <Stat>{attackInformation.numberOfChangesOfPossession}</Stat>
                </StatBlock>
              )}
            </MatchStats>
          )}
          {divisionPlayers && divisionPlayers.length > 0 && (
            <AttackPlayers>
              <TeamRow>
                <PlayerInformation
                  team={actionTeam}
                  divisionPlayer={divisionPlayers[0]}
                  attackActions={attackActions}
                />
                <PlayerInformation
                  team={actionTeam}
                  divisionPlayer={divisionPlayers[2]}
                  attackActions={attackActions}
                />
              </TeamRow>
              <TeamRow>
                <PlayerInformation
                  team={actionTeam}
                  divisionPlayer={divisionPlayers[1]}
                  attackActions={attackActions}
                />
                <PlayerInformation
                  team={actionTeam}
                  divisionPlayer={divisionPlayers[3]}
                  attackActions={attackActions}
                />
              </TeamRow>
            </AttackPlayers>
          )}
        </CurrentPlayDescription>
      )}
    </Container>
  );
};

export default PlaylistInformation;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  font-size: 14px;
  width: 100%;
`;

const MatchStats = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
`;

const PlayerBadge = styled.div`
  display: flex;
  align-items: center;
`;

const Player = styled.div`
  display: flex;
  width: 50%;
  background-color: ${(props) => props.theme.colours.mainAccentBackground};
  padding: 10px;
  margin: 5px;
`;

const PlayerName = styled.div`
  display: flex;
  align-items: center;
  margin-right: auto;
`;

const PlayerNumber = styled.div`
  display: flex;
  align-items: center;
  padding: 0 5px;
  margin-left: 5px;
`;

const AttackPlayers = styled.div`
  display: flex;
  flex-direction: column;
  margin: 10px auto 5px auto;
  width: 100%;
`;

const TeamRow = styled.div`
  display: flex;
  align-items: center;
  color: white;
  width: 100%;
  padding: 5px;
  min-height: 40px;
`;

const MatchDescription = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  align-items: center;
  font-size: 24px;
  padding: 5px;
  justify-content: center;
`;

const CompetitionHeader = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
  font-size: 16px;
`;

const MatchHeaderDiv = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
  margin: 10px;
`;

const HeaderText = styled.div`
  display: flex;
  align-items: center;
`;

const CurrentPlayDescription = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  align-items: left;
  color: white;
  padding: 5px;
  border-radius: 0;
`;

const StatBlock = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  width: 200px;
  margin: 0 auto;
`;

const Label = styled.div`
  display: flex;
  flex-direction: row;
  width: 90%;
  margin-right: auto;
`;

const Stat = styled.div`
  display: flex;
  flex-direction: column;
  width: 70px;
  text-align: right;
  margin-right: 5px;
  margin-left: auto;
`;
