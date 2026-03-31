import React, { useEffect, useState } from "react";
import styled from "styled-components";

import ListSelector from "./common/ListSelector";

import TeamsExplorerChart from "../charts/TeamsExplorerChart";
import TeamPanel from "./TeamPanel";

const charts = [
  {
    dataSet: "teams",
    sectionType: "explorer",
    chartType: "teamsExplorer",
    width: 600,
    height: 800,
    chartTitle: "Filter and sort teams to reveal interesting information",
    id: "teamsExplorer",
    competitionId: null,
    dataAttributes: [
      {
        dataAttribute: "attackSuccess",
        label: "Attack success %",
        valueFormat: "percentage0",
        description: "Success is defined as scoring a goal within an attack",
        functions: {
          teamSummary(teamValue, format) {
            return `score in ${format(teamValue)} of attacks`;
          },
        },
      },
      {
        dataAttribute: "shotGoalRatio",
        label: "Shot percentage",
        valueFormat: "percentage0",
        description: "The percentage of all shots that are a goal",
        functions: {
          teamSummary(teamValue, format) {
            return `score on ${format(teamValue)} of shots`;
          },
        },
      },

      {
        dataAttribute: "averageAttackDuration",
        label: "Average attack duration",
        valueFormat: "round0s",
        description: "The average duration of each attack",
        functions: {
          teamSummary(teamValue, format) {
            return `average attack duration is ${format(teamValue)}`;
          },
        },
      },
      {
        dataAttribute: "timeToFirstShot",
        label: "Average time to first shot of attack",
        valueFormat: "round0s",
        description:
          "The average time from the start of an attack until the first shot",
        functions: {
          teamSummary(teamValue, format) {
            return `shot their first shot of the attack on average ${format(
              teamValue
            )} from the beginning of the attack`;
          },
        },
      },
      {
        dataAttribute: "timeToRecycledShot",
        label: "Average time to recycled shot",
        valueFormat: "round0s",
        description:
          "The average time from the retaining the ball after a shot until the next shot",
        functions: {
          teamSummary(teamValue, format) {
            return `shot their next shot on average ${format(
              teamValue
            )} after retaining the ball from the previous shot`;
          },
        },
      },
      {
        dataAttribute: "hitKorfRatio",
        label: "Hit korf or goal",
        valueFormat: "percentage0",
        description:
          "The percentage of shots that either go in or hit the korf",
        functions: {
          teamSummary(teamValue, format) {
            return `scored or hit the korf on a average ${format(
              teamValue
            )} all shots`;
          },
        },
      },
      {
        dataAttribute: "ratioOfMissedShotsRetained",
        label: "Non-scoring shot retained",
        valueFormat: "percentage0",
        description: "The percentage of non-scoring shots that were retained",
        functions: {
          teamSummary(teamValue, format) {
            return `retained the ball on average ${format(
              teamValue
            )} after every non-scoring shot`;
          },
        },
      },

      {
        dataAttribute: "hitKorfAndRetainedRatio",
        label: "Non-scoring shot, hit korf and retained",
        valueFormat: "percentage0",
        description:
          "The percentage of non-scoring shots that hit the korf and were retained",
        functions: {
          teamSummary(teamValue, format) {
            return `retained ${format(
              teamValue
            )} of non-scoring shots that hit the korf`;
          },
        },
      },
      {
        dataAttribute: "missedKorfAndRetainedRatio",
        label: "Non-scoring shot, missed korf and retained",
        valueFormat: "percentage0",
        description:
          "The percentage of non-scoring shots that missed the korf and were retained",
        functions: {
          teamSummary(teamValue, format) {
            return `retained ${format(
              teamValue
            )} of non-scoring shots that missed the korf`;
          },
        },
      },
    ],
  },
];

const createStats = (items) => {
  const shots = items.reduce((acc, val) => {
    return acc + val.numberOfShots;
  }, 0);
  const goals = items.reduce((acc, val) => {
    return acc + val.numberOfGoals;
  }, 0);
  const numberOfAttacks = items.reduce((acc, val) => {
    return acc + val.numberOfAttacks;
  }, 0);
  const totalAttackTime = items.reduce((acc, val) => {
    return acc + val.totalAttackTime;
  }, 0);
  const missedShots = items.reduce((acc, val) => {
    return acc + val.numberOfMissedShots;
  }, 0);
  const missedShotsRetained = items.reduce((acc, val) => {
    return acc + val.numberOfMissedAndRetainedShots;
  }, 0);
  const firstShots = items.reduce((acc, val) => {
    return acc + val.numberOfFirstShots;
  }, 0);
  const timeToFirstShots = items.reduce((acc, val) => {
    return acc + val.totalTimeToFirstShots;
  }, 0);
  const recycledShots = items.reduce((acc, val) => {
    return acc + val.numberOfRecycledShots;
  }, 0);
  const timeToRecycledShots = items.reduce((acc, val) => {
    return acc + val.totalTimeForRecycledShots;
  }, 0);
  const hitKorfShots = items.reduce((acc, val) => {
    return acc + val.numberOfShotsThatHitKorf;
  }, 0);
  const hitKorfAndRetainedShots = items.reduce((acc, val) => {
    return acc + val.numberOfShotsThatHitKorfAndRetained;
  }, 0);
  const missedKorfShots = items.reduce((acc, val) => {
    return acc + val.numberOfShotsThatMissedKorf;
  }, 0);
  const missedKorfAndRetainedShots = items.reduce((acc, val) => {
    return acc + val.numberOfShotsThatMissedKorfAndRetained;
  }, 0);
  return {
    shotGoalRatio: shots ? goals / shots : null,
    attackSuccess: numberOfAttacks ? goals / numberOfAttacks : null,
    averageAttackDuration: numberOfAttacks
      ? totalAttackTime / numberOfAttacks
      : null,
    ratioOfMissedShotsRetained: missedShots
      ? missedShotsRetained / missedShots
      : null,
    timeToFirstShot: firstShots ? timeToFirstShots / firstShots : null,
    timeToRecycledShot: recycledShots
      ? timeToRecycledShots / recycledShots
      : null,
    hitKorfRatio: shots ? hitKorfShots / shots : null,
    hitKorfAndRetainedRatio: hitKorfShots
      ? hitKorfAndRetainedShots / hitKorfShots
      : null,
    missedKorfAndRetainedRatio: missedKorfShots
      ? missedKorfAndRetainedShots / missedKorfShots
      : null,
  };
};

const getWinLoseFromDataAttributeAdvantage = (dataAttribute, leagues) => {
  const allMatches = [];
  let win = 0;
  let loss = 0;
  let draw = 0;
  leagues
    .filter((l) => l.active)
    .forEach((league) => {
      allMatches.push(...league.matches);
    });
  allMatches.forEach((match) => {
    const { summary, homeScore, awayScore, homeTeamId, awayTeamId } = match;

    const homeTeamSummary = summary.find((t) => t.teamId === homeTeamId);
    const awayTeamSummary = summary.find((t) => t.teamId === awayTeamId);

    const homeAdvantage =
      homeTeamSummary[dataAttribute] > awayTeamSummary[dataAttribute];
    if (homeScore > awayScore) {
      if (homeAdvantage) {
        win++;
      } else {
        loss++;
      }
    }
    if (homeScore < awayScore) {
      if (!homeAdvantage) {
        win++;
      } else {
        loss++;
      }
    }
    if (homeScore === awayScore) {
      draw++;
    }
  });
  return { win, loss, draw };
};

const TeamsExplorerPanel = ({
  teams: rawTeams,
  competitions,
  leagues,
  selectedTeamId,
}) => {
  const [teams, setTeams] = useState();
  const [selectedTeam, setSelectedTeam] = useState();
  const dataAttributes = charts[0].dataAttributes.map((dataAttribute) => {
    dataAttribute.winLossFactor = getWinLoseFromDataAttributeAdvantage(
      dataAttribute.dataAttribute,
      leagues
    );
    return dataAttribute;
  });

  useEffect(() => {
    if (!teams) {
      const decoratedTeams = rawTeams
        .filter((t) => t.teamStats)
        .map((team) => {
          Object.assign(team, createStats([team.teamStats]));
          const league = leagues.find(
            (league) => league.leagueId === team.leagueId
          );
          team.colour = league.colour;
          team.textColour = league.textColour;
          if (
            competitions.length === 1 &&
            competitions[0].competitionId === 127 &&
            competitions[0].competitionRanking
          ) {
            team.ranking = competitions[0].competitionRanking.reduce(
              (acc, val) => {
                return val.teamId === team.wkTeamId ? val.ranking : acc;
              },
              null
            );
          }
          return team;
        });

      setTeams(decoratedTeams);
    }
  }, [competitions, leagues, rawTeams, teams]);

  useEffect(() => {
    if (selectedTeamId && teams) {
      setSelectedTeam(teams.find((t) => t.teamId === selectedTeamId));
    }
  }, [selectedTeamId, teams]);

  const onTeamHovered = () => {};

  const [currentDataAttribute, setCurrentDataAttribute] = useState(
    charts[0].dataAttributes[0].dataAttribute
  );

  const handleDataAttributeChange = (props) => {
    if (!props) return;
    setCurrentDataAttribute(props.dataAttribute);
  };

  const averageData = createStats(
    leagues.filter((l) => l.active).map((l) => l.leagueStats)
  );

  return (
    <Container>
      <HeaderSection>
        {leagues && (
          <SelectRow>
            <FilterLabel>Sort by: </FilterLabel>
            <ListSelector
              items={charts[0].dataAttributes}
              itemKey="dataAttribute"
              valueKey="label"
              placeholder="Select"
              width={500}
              onChange={handleDataAttributeChange}
              initialItem={charts[0].dataAttributes[0]}
              idRref="sortTeams"
            />
          </SelectRow>
        )}
      </HeaderSection>
      <BottomSection>
        <ChartSection>
          {teams && (
            <TeamsExplorerChart
              teams={teams}
              currentDataAttribute={currentDataAttribute}
              charts={charts}
              onTeamHovered={onTeamHovered}
              setSelectedTeam={setSelectedTeam}
              leagues={leagues}
              selectedTeam={selectedTeam}
            />
          )}
        </ChartSection>
        {selectedTeam ? (
          <TeamSection>
            <TeamPanel
              teams={teams}
              team={selectedTeam}
              competitions={competitions}
              setTeams={setTeams}
              setSelectedTeam={setSelectedTeam}
              dataAttributes={dataAttributes}
              leagues={leagues}
              averageData={averageData}
            />
          </TeamSection>
        ) : teams ? (
          <TeamSectionEmpty>
            <PlaceholderWrapper>
              <PlaceholderText>select team to explore</PlaceholderText>
            </PlaceholderWrapper>
          </TeamSectionEmpty>
        ) : null}
      </BottomSection>
    </Container>
  );
};

export default TeamsExplorerPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  padding: 5px;
  height: calc(100vh - 100px);
  min-height: calc(100vh - 150px);
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  background-color: ${(props) => props.theme.colours.mainPageBackground};
  position: relative;
`;

const PlaceholderWrapper = styled.div`
  display: none;
  height: 100%;
  @media (min-width: 820px) {
    display: flex;
  }
`;

const PlaceholderText = styled.div`
  display: flex;
  margin: auto;
  color: ${(props) => props.theme.colours.whiteOpacity20};
  font-size: 28px;
  text-shadow: -1px -1px 1px #fff, 1px 1px 1px #000;
  opacity: 0.3;
`;

const HeaderSection = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 60px;
  margin-bottom: 20px;
  width: 100%;
  @media (min-width: 820px) {
    padding-bottom: 0;
    margin-top: 0;
    margin-bottom: 0;
  }
`;

const BottomSection = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  height: 100%;
  background-color: ${(props) => props.theme.colours.blackOpacity20};
`;

const ChartSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  @media (min-width: 820px) {
    width: 50%;
  }
`;

const TeamSectionEmpty = styled.div`
  display: none;
  flex-direction: column;
  width: 100%;
  height: 100%;
  flex: 1;
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  right: 0;
  padding: 60px 0 0 0;
  @media (min-width: 820px) {
    display: flex;
    padding: 10px 0 0 0;
    position: relative;
    width: 50%;
    height: calc(100%-40px);
  }
`;

const TeamSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  flex: 1;
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  right: 0;
  padding: 10px 10px 0 10px;
  @media (min-width: 820px) {
    padding: 0px;
    position: relative;
    width: 50%;
    height: calc(100%-40px);
  }
`;

const SelectRow = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  font-size: 22px;
  padding: 5px;
  align-items: center;
  @media (min-width: 820px) {
    flex-direction: row;
  }
  color: white;
`;

const FilterLabel = styled.div`
  display: flex;
  align-items: center;
  margin-right: 5px;
  font-size: 14px;
  padding: 5px;
`;
