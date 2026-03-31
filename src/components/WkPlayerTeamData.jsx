import React from "react";
import styled from "styled-components";

import { ExpandLess as ShowLessIcon } from "@styled-icons/material/ExpandLess";
import { ExpandMore as ShowMoreIcon } from "@styled-icons/material/ExpandMore";

import SpriteIcon from "../components/common/SpriteIcon";
import IconWrapper from "../components/common/IconWrapper";

import WkPlayerStats from "components/WkPlayerStats";
import WkPlayerCompetition from "./WkPlayerCompetition";

import { getStatsFromMatchesStats } from "utils/commentaryHelperFunctions";

const WkPlayerTeamData = ({
  player,
  teams,
  handleClickToggleTeam,
  handleShowTeamCareerStats,
  handleShowTeamCompetitions,
  team,
  competitions,
  setCompetitions,
  matches,
}) => {
  const {
    competitionIds,
    numberOfMatches,
    started,
    goals,
    subbedIn,
    subbedOut,
    timeOnPitch,
  } = getStatsFromMatchesStats({
    matchesStats: player.matchesStats.filter((m) => m.teamId === team.teamId),
  });

  return (
    <Container>
      <TeamTable>
        <TeamTableHeader>
          <SpriteIcon item={team} height={16} />
          <TeamNameTitle>{team.teamName}</TeamNameTitle>
          {!team.visible && (
            <ShortPlayerStatLabel>
              {`${numberOfMatches} match${numberOfMatches === 1 ? "" : "es"}`}
            </ShortPlayerStatLabel>
          )}
          <ToggleVisible
            onClick={() =>
              handleClickToggleTeam({
                teamId: team.teamId,
                newVisible: !team.visible,
              })
            }
          >
            <IconWrapper size={32} clickable>
              {team.visible ? <ShowLessIcon /> : <ShowMoreIcon />}
            </IconWrapper>
          </ToggleVisible>
        </TeamTableHeader>
        {team.visible && (
          <>
            <SectionHeader>
              <Label>Career statistics</Label>
              <ToggleVisible
                onClick={() =>
                  handleShowTeamCareerStats({
                    teamId: team.teamId,
                    newVisible: !team.showCareerStats,
                  })
                }
              >
                <IconWrapper size={32} clickable>
                  {team.showCareerStats ? <ShowLessIcon /> : <ShowMoreIcon />}
                </IconWrapper>
              </ToggleVisible>
            </SectionHeader>
            {team.showCareerStats && (
              <WkPlayerStats
                numberOfMatches={numberOfMatches}
                started={started}
                goals={goals}
                subbedIn={subbedIn}
                subbedOut={subbedOut}
                timeOnPitch={timeOnPitch}
              />
            )}
            <SectionHeader>
              <Label>Competitions and matches</Label>
              {!player.visibleCompetitionsForTeamIds.includes(team.teamId) && (
                <ShortPlayerStatLabel>{`${competitionIds.length} competition${
                  competitionIds.length === 1 ? "" : "s"
                }`}</ShortPlayerStatLabel>
              )}
              <ToggleVisible
                onClick={() =>
                  handleShowTeamCompetitions({
                    teamId: team.teamId,
                    newVisible: !player.visibleCompetitionsForTeamIds.includes(
                      team.teamId
                    ),
                  })
                }
              >
                <IconWrapper size={32} clickable>
                  {player.visibleCompetitionsForTeamIds.includes(
                    team.teamId
                  ) ? (
                    <ShowLessIcon />
                  ) : (
                    <ShowMoreIcon />
                  )}
                </IconWrapper>
              </ToggleVisible>
            </SectionHeader>
            {player.visibleCompetitionsForTeamIds.includes(team.teamId) && (
              <TeamCompetitionsWrapper>
                {competitions
                  .filter((c) => competitionIds.includes(c.competitionId))
                  .map((competition) => {
                    return (
                      <WkPlayerCompetition
                        key={competition.competitionId}
                        competition={competition}
                        matches={matches}
                        teams={teams}
                        setCompetitions={setCompetitions}
                        player={player}
                      />
                    );
                  })}
              </TeamCompetitionsWrapper>
            )}
          </>
        )}
      </TeamTable>
    </Container>
  );
};

export default WkPlayerTeamData;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding-top: 5px;
`;

const Label = styled.div`
  display: flex;
  align-items: center;
  margin-left: 5px;
  margin-right: auto;
`;

const ToggleVisible = styled.div`
  display: flex;
  margin-left: 10px;
`;

const TeamCompetitionsWrapper = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
`;

const TeamTable = styled.div`
  display: flex;
  flex-direction: column;
  margin: 10px auto 5px auto;
  width: 100%;
  background-color: ${(props) => props.theme.colours.buttonBackground};
`;

const TeamTableHeader = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  color: white;
  background-color: ${(props) => props.theme.colours.navbarBackground};
  padding: 5px;
  border-radius: 0;
`;

const TeamNameTitle = styled.div`
  display: flex;
  align-items: center;
  margin-right: auto;
  margin-left: 5px;
`;

const SectionHeader = styled.div`
  display: flex;
  width: 100%;
`;

const ShortPlayerStatLabel = styled.div`
  display: flex;
  align-items: center;
  margin-left: auto;
`;
