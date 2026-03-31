import React, { useState } from "react";
import styled from "styled-components";

import SpriteIcon from "../common/SpriteIcon";
import CommentaryAnalysisDivision from "./CommentaryAnalysisDivision";

const CommentaryLineUpsAnalysis = ({
  teams,
  players,
  wkData,
  handleShowPlayer,
}) => {
  const teamIds = teams.map((t) => t.teamId);
  const teamsHavePlayerEachother = wkData.matches.reduce((acc, val) => {
    return !acc &&
      teamIds.includes(val.homeTeamId) &&
      teamIds.includes(val.awayTeamId) &&
      val.matchId < wkData.match.matchId
      ? true
      : acc;
  }, false);
  const [highlightedPlayerIds, setHighlightedPlayerIds] = useState([]);
  const elements = [
    {
      elementId: "startingPlayersWhoStartedLastMatch",
    },
    {
      elementId: "startingPlayersWhoPlayedInLastHeadToHeadMatch",
    },
    {
      elementId: "startingPlayersMakingTheirDebut",
    },
  ];
  const handleHighlightPlayers = ({ playerIds }) => {
    setHighlightedPlayerIds(playerIds);
  };
  const { match } = wkData;

  players.map((p) => {
    p.highlighted = highlightedPlayerIds.includes(p.playerId);
    const wkPlayer = wkData.players.find((d) => d.playerId === p.playerId);
    if (wkPlayer) {
      p.matchesStats = wkPlayer.matchesStats;
    }
    return p;
  });

  teams.map((team) => {
    const teamMatches = wkData.matches.filter((m) =>
      [m.homeTeamId, m.awayTeamId].includes(team.teamId)
    );

    const lastMatchId = teamMatches
      .filter((m) => m.matchId < match.matchId)
      .reduce((acc, val) => {
        return val.matchId > acc ? val.matchId : acc;
      }, 0);

    const lastMatchPlayersObjects = wkData.players
      .filter((p) => p.teamId === team.teamId)
      .filter((p) => p.matchesStats.find((m) => m.matchId === lastMatchId))
      .map((player) => {
        return {
          ...player.matchesStats.find((m) => m.matchId === lastMatchId),
          playerId: player.playerId,
        };
      });

    team.lastMatchStartingPlayerIds = lastMatchPlayersObjects
      .filter((o) => o.started)
      .map((m) => m.playerId);

    team.numberOfStartingPlayersThatStartedLastMatch = players
      .filter((p) => p.position !== "R")
      .filter((p) =>
        team.lastMatchStartingPlayerIds.includes(p.playerId)
      ).length;

    const headToHeadMatches = wkData.matches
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

    const lastHeadToHeadMatchPlayersObjects = wkData.players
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

    team.numberOfStartingPlayersThatPlayedInLastHeadToHeadMatch = players
      .filter((p) => p.teamId === team.teamId)
      .filter((p) => p.position !== "R")
      .filter((p) => team.lastHeadToHeadPlayerIds.includes(p.playerId)).length;

    team.startingPlayersMakingTheirDebut = players
      .filter((p) => p.teamId === team.teamId)
      .filter((p) => p.position !== "R")
      .filter((p) =>
        p.matchesStats
          ? !p.matchesStats.find(
              (m) =>
                m.matchId < match.matchId &&
                (m.started || m.subbedIn) &&
                m.teamId === team.teamId
            )
          : false
      );
    team.startingPlayersMakingTheirDebutPlayerIds =
      team.startingPlayersMakingTheirDebut.map((p) => p.playerId);
    team.numberOfStartingPlayersMakingTheirDebut =
      team.startingPlayersMakingTheirDebut.length;

    return team;
  });

  elements.map((element) => {
    switch (element.elementId) {
      case "startingPlayersWhoStartedLastMatch": {
        element.visible = !!(
          teams[0].numberOfStartingPlayersThatStartedLastMatch +
          teams[1].numberOfStartingPlayersThatStartedLastMatch
        );
        break;
      }
      case "startingPlayersWhoPlayedInLastHeadToHeadMatch": {
        element.visible = teamsHavePlayerEachother;
        break;
      }
      case "startingPlayersMakingTheirDebut": {
        element.visible = !!(
          teams[0].numberOfStartingPlayersMakingTheirDebut +
          teams[1].numberOfStartingPlayersMakingTheirDebut
        );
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
        return (
          <TeamSection key={team.teamId} accent={index === 0}>
            <TeamHeader
              onClick={() =>
                handleHighlightPlayers({
                  playerIds: [],
                })
              }
            >
              <SpriteIcon item={team} height={22} />
              <TeamName left>{team.teamName}</TeamName>
            </TeamHeader>
            <ElementsWrapper height={maxDisplayElements * 38}>
              {elements
                .filter((element) => {
                  return element.visible;
                })
                .map((element) => {
                  const { elementId, visible } = element;
                  return (
                    <ElementWrapper key={elementId}>
                      {elementId === "startingPlayersWhoStartedLastMatch" &&
                        visible && (
                          <ElementHeader
                            onClick={() =>
                              handleHighlightPlayers({
                                playerIds: team.lastMatchStartingPlayerIds,
                              })
                            }
                            onMouseEnter={() =>
                              handleHighlightPlayers({
                                playerIds: team.lastMatchStartingPlayerIds,
                              })
                            }
                            onMouseLeave={() =>
                              handleHighlightPlayers({
                                playerIds: [],
                              })
                            }
                            clickable={
                              team.numberOfStartingPlayersThatStartedLastMatch
                            }
                          >
                            <HeaderText>
                              {`${
                                team.numberOfStartingPlayersThatStartedLastMatch
                              } starting player${
                                team.numberOfStartingPlayersThatStartedLastMatch ===
                                1
                                  ? ""
                                  : "s"
                              } that also started last match`}
                            </HeaderText>
                          </ElementHeader>
                        )}
                      {elementId ===
                        "startingPlayersWhoPlayedInLastHeadToHeadMatch" &&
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
                              team.numberOfStartingPlayersThatPlayedInLastHeadToHeadMatch
                            }
                          >
                            <HeaderText>
                              {`${
                                team.numberOfStartingPlayersThatPlayedInLastHeadToHeadMatch
                              } starting player${
                                team.numberOfStartingPlayersThatPlayedInLastHeadToHeadMatch ===
                                1
                                  ? ""
                                  : "s"
                              } played in last head to head`}
                            </HeaderText>
                          </ElementHeader>
                        )}
                      {elementId === "startingPlayersMakingTheirDebut" &&
                        team.numberOfStartingPlayersMakingTheirDebut > 0 && (
                          <ElementHeader
                            onClick={() =>
                              handleHighlightPlayers({
                                playerIds:
                                  team.startingPlayersMakingTheirDebutPlayerIds,
                              })
                            }
                            onMouseEnter={() =>
                              handleHighlightPlayers({
                                playerIds:
                                  team.startingPlayersMakingTheirDebutPlayerIds,
                              })
                            }
                            onMouseLeave={() =>
                              handleHighlightPlayers({
                                playerIds: [],
                              })
                            }
                            clickable={
                              team.numberOfStartingPlayersMakingTheirDebut
                            }
                          >
                            <HeaderText>
                              {`${
                                team.numberOfStartingPlayersMakingTheirDebut
                              } starting player${
                                team.numberOfStartingPlayersMakingTheirDebut ===
                                1
                                  ? ""
                                  : "s"
                              } making their competition debut`}
                            </HeaderText>
                          </ElementHeader>
                        )}
                    </ElementWrapper>
                  );
                })}
            </ElementsWrapper>
            <DivisionsWrapper>
              {[
                { position: "A", title: "First attack" },
                { position: "D", title: "First defence" },
                { position: "R", title: "Subs", subDivision: true },
              ].map((divisionObject) => {
                return (
                  <CommentaryAnalysisDivision
                    players={players.filter(
                      (p) =>
                        p.teamId === team.teamId &&
                        p.position === divisionObject.position
                    )}
                    key={divisionObject.position}
                    handleShowPlayer={handleShowPlayer}
                    team={team}
                    divisionObject={divisionObject}
                    match={match}
                  />
                );
              })}
            </DivisionsWrapper>
          </TeamSection>
        );
      })}
    </Container>
  );
};

export default CommentaryLineUpsAnalysis;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: 0 auto;

  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  @media (${(props) => props.theme.device.tablet}) {
    font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
    flex-direction: row;
    flex-wrap: wrap;
  }
`;
const ElementsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 10px 0 5px 0;
  @media (${(props) => props.theme.device.tablet}) {
    height: ${(props) => props.height}px;
  }
`;

const ElementWrapper = styled.div`
  display: flex;
  width: 100%;
  padding: 5px 0 0 0;
  justify-content: center;
`;

const ElementHeader = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  position: relative;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  justify-content: center;
  margin-bottom: 2px;
  background-color: ${(props) => props.theme.colours.rowBackgroundAccent};

  padding: 1px 0;
`;

const DivisionsWrapper = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
`;

const HeaderText = styled.div`
  display: flex;
  width: 100%;
  justify-content: center;
`;

const TeamSection = styled.div`
  display: flex;
  flex-direction: column;
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  justify-content: flex-start;
  flex-grow: 1;
  margin: 5px 0;
  @media (${(props) => props.theme.device.tablet}) {
    width: calc(50% - 20px);
    margin: 5px;
  }
`;

const TeamHeader = styled.div`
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
  padding: 0 15px;
`;

const TeamName = styled.div`
  display: flex;
  width: 100%;
  justify-content: ${(props) => (props.left ? "flex-start" : "flex-end")};
  margin-left: 20px;
  padding: 5px;
  font-size: 20px;
`;
