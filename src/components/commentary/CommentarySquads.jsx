import React, { useState } from "react";
import styled from "styled-components";

import SpriteIcon from "../common/SpriteIcon";
import { TeamToken } from "components/common/Tokens";

import { labelFormats } from "utils/formatText";
import { sortPlayers } from "../../utils/commentaryHelperFunctions";

const CommentarySquads = ({ teams, wkData, handleShowPlayer }) => {
  const { match, matches } = wkData;
  const players = sortPlayers({
    players: wkData.players,
    sortObject: {
      sortId: 1,
      first: "playerGender",
      firstDirection: "up",
      second: "shirtInteger",
      secondDirection: "up",
    },
  });
  const teamIds = teams.map((t) => t.teamId);
  const teamsHavePlayerEachother = matches.reduce((acc, val) => {
    return !acc &&
      teamIds.includes(val.homeTeamId) &&
      teamIds.includes(val.awayTeamId) &&
      val.matchId < match.matchId
      ? true
      : acc;
  }, false);
  const [highlightedPlayerIds, setHighlightedPlayerIds] = useState([]);
  const elements = [
    {
      elementId: "squadPlayersWhoPlayedInLastHeadToHeadMatch",
    },
  ];
  const handleHighlightPlayers = ({ playerIds }) => {
    setHighlightedPlayerIds(playerIds);
  };

  players.map((p) => {
    p.highlighted = highlightedPlayerIds.includes(p.playerId);
    return p;
  });

  teams.map((team) => {
    const teamPlayers = players.filter((p) => p.teamId === team.teamId);
    const headToHeadMatches = matches
      .filter(
        (match) =>
          teamIds.includes(match.homeTeamId) &&
          teamIds.includes(match.awayTeamId)
      )
      .sort((a, b) => (b.matchId > a.matchId ? -1 : 1));

    const lastHeadToHeadMatchId = headToHeadMatches
      .filter((m) => m.matchId < match.matchId)
      .reduce((acc, val) => {
        return val.matchId > acc ? val.matchId : acc;
      }, 0);

    const lastHeadToHeadMatchPlayersObjects = teamPlayers
      .filter((p) => p.teamId === team.teamId)
      .filter((p) =>
        p.matchesStats.find((m) => m.matchId === lastHeadToHeadMatchId)
      )
      .sort((a, b) => (b.matchId > a.matchId ? -1 : 1))
      .map((player) => {
        return {
          ...player.matchesStats.find(
            (m) => m.matchId === lastHeadToHeadMatchId
          ),
          playerId: player.playerId,
        };
      });

    team.lastHeadToHeadPlayerIds = lastHeadToHeadMatchPlayersObjects
      .filter((o) => o.timeOnPitch)
      .map((m) => m.playerId);

    team.numberOfSquadPlayersThatPlayedInLastHeadToHeadMatch = teamPlayers
      .filter((p) => p.teamId === team.teamId)
      .filter((p) => team.lastHeadToHeadPlayerIds.includes(p.playerId)).length;

    return team;
  });

  elements.map((element) => {
    switch (element.elementId) {
      case "squadPlayersWhoPlayedInLastHeadToHeadMatch": {
        element.visible = teamsHavePlayerEachother;
        break;
      }

      default:
    }
    return element;
  });

  const maxDisplayElements = elements.reduce((acc, val) => {
    return val.visible ? acc + 1 : acc;
  }, 0);

  return (
    <Container>
      {teams.map((team, index) => {
        const teamPlayers = players
          .filter((p) => p.teamId === team.teamId)
          .sort((a, b) => (a.playerGender > b.playerGender ? -1 : 1))
          .sort((a, b) => (a.shirtInteger > b.shirtInteger ? 1 : -1));
        const totalGoals = teamPlayers.reduce((acc, val) => {
          const playerGoals = val.matchesStats.reduce((acc, val) => {
            return val.teamId === team.teamId && val.matchId < match.matchId
              ? acc + val.goals
              : acc;
          }, 0);
          return acc + playerGoals;
        }, 0);

        const averageGoals = totalGoals / teamPlayers.length;
        const totalMatches = teamPlayers.reduce((acc, val) => {
          const playerMatches = val.matchesStats.reduce((acc, val) => {
            return val.teamId === team.teamId && val.matchId < match.matchId
              ? acc + 1
              : acc;
          }, 0);
          return acc + playerMatches;
        }, 0);
        const averageMatches = totalMatches / teamPlayers.length;
        return (
          <TeamSection key={team.teamId} accent={index === 0}>
            <TeamRow
              onClick={() =>
                handleHighlightPlayers({
                  playerIds: [],
                })
              }
            >
              <SpriteIcon item={team} height={22} />
              <TeamName left>{team.teamName}</TeamName>
            </TeamRow>
            <ElementsWrapper height={maxDisplayElements * 38}>
              {elements
                .filter((element) => {
                  return element.visible;
                })
                .map((element) => {
                  const { elementId, visible } = element;
                  return (
                    <ElementWrapper key={elementId}>
                      {elementId ===
                        "squadPlayersWhoPlayedInLastHeadToHeadMatch" &&
                        visible && (
                          <ElementHeader
                            onClick={() =>
                              handleHighlightPlayers({
                                playerIds: team.lastHeadToHeadPlayerIds,
                              })
                            }
                            onMouseEnter={() =>
                              handleHighlightPlayers({
                                playerIds: team.lastHeadToHeadPlayerIds,
                              })
                            }
                            onMouseLeave={() =>
                              handleHighlightPlayers({
                                playerIds: [],
                              })
                            }
                            clickable={
                              team.numberOfSquadPlayersThatPlayedInLastHeadToHeadMatch
                            }
                          >
                            <HeaderText>
                              {`${team.numberOfSquadPlayersThatPlayedInLastHeadToHeadMatch} squad players played in last head to head`}
                            </HeaderText>
                          </ElementHeader>
                        )}
                    </ElementWrapper>
                  );
                })}
            </ElementsWrapper>
            <SquadWrapper>
              <TopRow>
                <TeamToken team={team} showFullName />
                <Title />
                <StatDiv>G</StatDiv>
                <StatDiv>M</StatDiv>
              </TopRow>
              {teamPlayers.map((player, index) => {
                const playerTeamObjects = player.matchesStats
                  .filter((p) => p.teamId === team.teamId)
                  .filter((p) => p.matchId < match.matchId);
                const goals = playerTeamObjects.reduce((acc, val) => {
                  return acc + val.goals;
                }, 0);
                const matches = playerTeamObjects.reduce((acc, val) => {
                  return val.timeOnPitch ? acc + 1 : acc;
                }, 0);

                return (
                  <PlayerRow key={player.playerUrl} accent={index % 2 === 0}>
                    <PlayerWrapper>
                      <PlayerNumber>{player.shirtInteger}</PlayerNumber>
                      <PlayerName
                        onClick={() =>
                          handleShowPlayer({ playerId: player.playerId })
                        }
                      >
                        {player.playerName}
                      </PlayerName>
                    </PlayerWrapper>
                    {player.highlighted ? (
                      <>
                        <StatDiv />
                        <StatDiv>
                          <Indicator />
                        </StatDiv>
                      </>
                    ) : (
                      <>
                        <StatDiv>{`${labelFormats.padNumberTo2Spaces(
                          goals
                        )}`}</StatDiv>
                        <StatDiv>{`${labelFormats.padNumberTo2Spaces(
                          matches
                        )}`}</StatDiv>
                      </>
                    )}
                  </PlayerRow>
                );
              })}
              <StatRow>
                <TextDiv>{`Goals per match: ${labelFormats.round2(
                  totalGoals / totalMatches
                )}`}</TextDiv>
                <StatDiv>Av:</StatDiv>
                <StatDiv>{`${labelFormats.round0(averageGoals)}`}</StatDiv>
                <StatDiv>{`${labelFormats.round0(averageMatches)}`}</StatDiv>
              </StatRow>
            </SquadWrapper>
          </TeamSection>
        );
      })}
    </Container>
  );
};

export default CommentarySquads;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: 0 auto;
  font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
    flex-wrap: wrap;
    font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
  }
`;
const ElementsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 5px;
  height: ${(props) => props.height}px;
`;

const ElementWrapper = styled.div`
  display: flex;
  width: 100%;
  padding: 5px;
`;

const ElementHeader = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  position: relative;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
`;

const SquadWrapper = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
`;

const HeaderText = styled.div`
  display: flex;
  width: 100%;
`;

const TeamSection = styled.div`
  display: flex;
  flex-direction: column;
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  justify-content: flex-start;

  @media (${(props) => props.theme.device.tablet}) {
    width: calc(50% - 20px);
  }
  margin: 5px;
  flex-grow: 1;
`;

const TeamRow = styled.div`
  display: flex;
  background-color: ${(props) =>
    props.stripe
      ? props.theme.colours.rowBackgroundStripe
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 5px;
  align-items: center;
  min-height: 60px;
`;

const TeamName = styled.div`
  display: flex;
  width: 100%;
  justify-content: ${(props) => (props.left ? "flex-start" : "flex-end")};
  margin-left: 20px;
  padding: 5px;
  font-size: 20px;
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
`;

const PlayerName = styled.div`
  display: flex;
  align-items: center;
  cursor: pointer;
  margin-left: 5px;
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

const PlayerRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 5px 10px;
  background-color: ${(props) =>
    props.accent ? props.theme.colours.rowBackgroundAccent : null};
  color: ${(props) => props.theme.colours.mainColour};
`;
