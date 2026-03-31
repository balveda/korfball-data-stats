import React, { useState } from "react";
import styled from "styled-components";

import { KeyboardArrowUp as LessIcon } from "@styled-icons/material/KeyboardArrowUp";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";
import { ViewList as ViewListIcon } from "@styled-icons/material/ViewList";
import { Apps as ViewTilesIcon } from "@styled-icons/material/Apps";

import IconWrapper from "./common/IconWrapper";

import SpriteIcon from "./common/SpriteIcon";

import PlayersTable from "./PlayersTable";
import TeamCompetitionMatches from "./TeamCompetitionMatches";
import DivisionsList from "./DivisionsList";
import PlaylistLinksPanel from "./PlaylistLinksPanel";
import PanelRow from "./common/PanelRow";
import MatchesTiles from "./MatchesTiles";

import { teamPlaylists } from "../data/playlists";

const TeamInformation = ({
  teams,
  teamData,
  competitions,
  filterCompetitionId,
}) => {
  const [matchesViewType, setMatchesViewType] = useState("tiles");
  const team = teamData.wkTeam;
  if (filterCompetitionId) {
    teamData.players = teamData.players
      .filter((p) =>
        p.matchesStats.find((m) => m.competitionId === filterCompetitionId)
      )
      .map((player) => {
        player.matchesStats = player.matchesStats.filter(
          (m) => m.competitionId === filterCompetitionId
        );
        player.totalGoals = player.matchesStats.reduce((acc, val) => {
          return acc + val.goals;
        }, 0);
        player.totalShots = player.matchesStats.reduce((acc, val) => {
          return acc + val.shots;
        }, 0);
        player.shotPercentage = player.totalShots
          ? player.totalGoals / player.totalShots
          : null;
        player.numberOfMatches = player.matchesStats.length;
        return player;
      });
    teamData.matches = teamData.matches.filter(
      (m) => m.competitionId === filterCompetitionId
    );

    team.matchesStats = team.matchesStats.filter(
      (m) => m.competitionId === filterCompetitionId
    );
    team.matches = team.matchesStats.length;
    team.goals = team.matchesStats.reduce((acc, val) => {
      return acc + val.goals;
    }, 0);
    team.shots = team.matchesStats.reduce((acc, val) => {
      return acc + val.shots;
    }, 0);

    team.playlistInformation = team.playlistInformation.filter(
      (m) => m.competitionId === filterCompetitionId
    );
  }

  const [sections, setSections] = useState([
    { sectionId: "playlists", active: true },
    { sectionId: "matches", active: true },
    { sectionId: "players", active: true },
    { sectionId: "divisions", active: true },
  ]);

  const handleSectionClick = (sectionId) => {
    setSections((state) => {
      return [
        ...state.map((s) => {
          return {
            ...s,
            active: s.sectionId === sectionId ? !s.active : s.active,
          };
        }),
      ];
    });
  };

  const showSection = (sectionId) => {
    return sections.find((s) => s.sectionId === sectionId && s.active);
  };

  return (
    <Container>
      <HeaderTeam>
        <SpriteIcon item={team} height={22} />
        <TeamName>{team.teamName}</TeamName>
      </HeaderTeam>
      <Table>
        <TeamTableHeader>
          <TeamRowRight>
            <StatLabel>Matches</StatLabel>
            <StatLabel>Shots</StatLabel>
            <StatLabel>Goals</StatLabel>
          </TeamRowRight>
        </TeamTableHeader>
        <TeamRow key={team.wkTeamId}>
          <SpriteIcon item={team} height={18} />
          <TeamName>{team.teamName}</TeamName>
          <TeamRowRight>
            <StatValue>{team.matches}</StatValue>
            <StatValue>{team.shots}</StatValue>
            <StatValue>{team.goals}</StatValue>
          </TeamRowRight>
        </TeamRow>
      </Table>

      <Section>
        <SectionHeader active={showSection("playlists")}>
          <SectionTitle>Playlists</SectionTitle>
          <MoreLessIconWrapper
            size={22}
            onClick={() => handleSectionClick("playlists")}
          >
            {showSection("playlists") ? <LessIcon /> : <MoreIcon />}
          </MoreLessIconWrapper>
        </SectionHeader>
        {showSection("playlists") && (
          <PlaylistLinksPanel
            playlistTypes={[
              ...teamPlaylists.map((playlistType) => {
                playlistType.url = `/playlist?teamId=${
                  team.wkTeamId
                }&domain=team&playlist=${playlistType.param}${
                  filterCompetitionId
                    ? `&competitionId=${filterCompetitionId}`
                    : ""
                }`;
                return playlistType;
              }),
            ]}
            playlistInformation={
              filterCompetitionId
                ? team.playlistInformation.filter(
                    (i) => i.competitionId === filterCompetitionId
                  )
                : team.playlistInformation
            }
          />
        )}
      </Section>

      <Section>
        <SectionHeader active={showSection("matches")}>
          <SectionTitle>Matches</SectionTitle>

          {showSection("matches") && (
            <SelectMatchViewSection>
              <ViewIconWrapper
                size={30}
                active={matchesViewType === "list"}
                clickable={matchesViewType !== "list"}
                onClick={() => setMatchesViewType("list")}
              >
                <ViewListIcon />
              </ViewIconWrapper>
              <ViewIconWrapper
                size={30}
                active={matchesViewType === "tiles"}
                clickable={matchesViewType !== "tiles"}
                onClick={() => setMatchesViewType("tiles")}
              >
                <ViewTilesIcon />
              </ViewIconWrapper>
            </SelectMatchViewSection>
          )}
          <MoreLessIconWrapper
            size={22}
            onClick={() => handleSectionClick("matches")}
          >
            {showSection("matches") ? <LessIcon /> : <MoreIcon />}
          </MoreLessIconWrapper>
        </SectionHeader>

        {matchesViewType === "tiles" && showSection("matches") && (
          <MatchesTilesWrapper>
            <MatchesTiles
              matches={teamData.matches.sort(
                (a, b) => b.wkMatchId - a.wkMatchId
              )}
              competitions={competitions}
              teams={teams}
            />
          </MatchesTilesWrapper>
        )}

        {matchesViewType === "list" &&
          showSection("matches") &&
          teamData.matches
            .reduce((acc, val) => {
              return acc.includes(val.competitionId)
                ? acc
                : [...acc, val.competitionId];
            }, [])
            .sort((a, b) => b - a)
            .map((competitionId) => {
              const competition = competitions.find(
                (c) => c.competitionId === competitionId
              );
              const matches = teamData.matches.filter(
                (m) => m.competitionId === competitionId
              );
              return (
                <TeamCompetitionMatches
                  key={competitionId}
                  competition={competition}
                  teams={teams}
                  matches={matches}
                  team={team}
                />
              );
            })}
      </Section>
      <Section>
        <SectionHeader active={showSection("players")}>
          <SectionTitle>Players</SectionTitle>
          <MoreLessIconWrapper
            size={22}
            onClick={() => handleSectionClick("players")}
          >
            {showSection("players") ? <LessIcon /> : <MoreIcon />}
          </MoreLessIconWrapper>
        </SectionHeader>
        {showSection("players") && (
          <PlayersTable
            players={teamData.players}
            initialNumberOfPlayers={5}
            showFullStats={true}
            hidePlaylistLinks={true}
            filterWkTeamIds={null}
            teams={teams}
          />
        )}{" "}
      </Section>
      {!filterCompetitionId && teamData.divisions && (
        <Section>
          <SectionHeader active={showSection("divisions")}>
            <SectionTitle>Divisions</SectionTitle>
            <MoreLessIconWrapper
              size={22}
              onClick={() => handleSectionClick("divisions")}
            >
              {showSection("divisions") ? <LessIcon /> : <MoreIcon />}
            </MoreLessIconWrapper>
          </SectionHeader>
          {showSection("divisions") && (
            <DivisionsList
              teams={teams}
              divisions={teamData.divisions}
              players={teamData.players}
            />
          )}
        </Section>
      )}
    </Container>
  );
};

export default TeamInformation;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 20px auto 0 auto;
  max-width: ${(props) => (props.theme.layout.maxAppWidth * 2) / 3}px;
  color: ${(props) => props.mainColour};
  width: 100%;
`;

const StatValue = styled.div`
  display: flex;
  flex-direction: column;
  width: 70px;
  text-align: right;
`;

const MatchesTilesWrapper = styled.div`
  display: flex;
  width: 100%;
  flex-wrap: wrap;
  justify-content: space-between;
`;

const MoreLessIconWrapper = styled(IconWrapper)`
  position: absolute;
  top: 10px;
  right: 0;
`;

const ViewIconWrapper = styled(IconWrapper)`
  opacity: ${(props) => (props.active ? 1 : 0.5)};
`;

const StatLabel = styled.div`
  display: flex;
  flex-direction: column;
  width: 70px;
  text-align: right;
`;

const HeaderTeam = styled.div`
  display: flex;
  align-items: center;
  margin: 0 auto;
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  padding-top: 10px;
`;

const SectionHeader = styled(PanelRow)`
  display: flex;
  flex-direction: column;
  position: relative;
  background-color: ${(props) => props.theme.colours.mainAccentBackground};
  border-bottom: ${(props) =>
    props.active ? `1px solid ${props.theme.colours.whiteOpacity20}` : ""};
`;

const SelectMatchViewSection = styled.div`
  display: flex;
  align-items: center;
  position: absolute;
  top: 10px;
  right: 30px;
`;

const SectionTitle = styled.div`
  display: flex;
  padding: 5px;
  margin-right: auto;
  font-size: 18px;
`;

const Table = styled.div`
  display: flex;
  flex-direction: column;
  margin: 10px auto 5px auto;
  width: 100%;
`;

const TeamTableHeader = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  background-color: ${(props) => props.theme.colours.mainAccentBackground};
  padding: 5px;
  border-radius: 0;
`;

const TeamName = styled.div`
  display: flex;
  align-items: center;
  margin-right: auto;
  margin-left: 10px;
`;

const TeamRow = styled.div`
  display: flex;
  align-items: center;
  background-color: ${(props) =>
    props.stripe
      ? props.theme.colours.rowBackgroundStripe
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 5px;
  min-height: 40px;
`;

const TeamRowRight = styled.div`
  display: flex;
  align-items: center;
  margin-left: auto;
`;
