import React from "react";
import styled from "styled-components";

import { ExpandLess as ShowLessIcon } from "@styled-icons/material/ExpandLess";
import { ExpandMore as ShowMoreIcon } from "@styled-icons/material/ExpandMore";

import SpriteIcon from "../components/common/SpriteIcon";
import IconWrapper from "../components/common/IconWrapper";

import WkPlayerStats from "components/WkPlayerStats";

import { getStatsFromMatchesStats } from "../utils/commentaryHelperFunctions";
import { formatPlayerPitchTime } from "../utils/formatText";

const WkPlayerCompetition = ({
  player,
  matches,
  competition,
  teams,
  setCompetitions,
}) => {
  const handleClickToggleCompetition = ({ competitionId, newVisible }) => {
    setCompetitions((state) => [
      ...state.map((s) => {
        s.visible = s.competitionId === competitionId ? newVisible : s.visible;
        return s;
      }),
    ]);
  };

  const { numberOfMatches, started, goals, subbedIn, subbedOut, timeOnPitch } =
    getStatsFromMatchesStats({
      matchesStats: player.matchesStats.filter(
        (m) => m.competitionId === competition.competitionId
      ),
    });

  const matchIds = player.matchesStats
    .filter((t) => t.competitionId === competition.competitionId)
    .reduce((acc, val) => {
      return val.timeOnPitch ? [...acc, val.matchId] : acc;
    }, []);

  return (
    <Container>
      <CompetitionRow
        colour={competition.visible ? competition.colour : null}
        textColour={competition.textColour}
      >
        <SpriteIcon item={competition} height={18} />
        <CompetitionTitle
          onClick={() =>
            handleClickToggleCompetition({
              competitionId: competition.competitionId,
              newVisible: !competition.visible,
            })
          }
        >
          {competition.competitionTitle
            ? competition.competitionTitle
            : competition.title}
        </CompetitionTitle>
        <ToggleVisible
          onClick={() =>
            handleClickToggleCompetition({
              competitionId: competition.competitionId,
              newVisible: !competition.visible,
            })
          }
        >
          <IconWrapper size={32} clickable>
            {competition.visible ? <ShowLessIcon /> : <ShowMoreIcon />}
          </IconWrapper>
        </ToggleVisible>
      </CompetitionRow>
      {competition.visible && (
        <ContentWrapper>
          <WkPlayerStats
            numberOfMatches={numberOfMatches}
            started={started}
            goals={goals}
            subbedIn={subbedIn}
            subbedOut={subbedOut}
            timeOnPitch={timeOnPitch}
          />
          <MatchesWrapper>
            {matches
              .filter((m) => m.competitionId === competition.competitionId)
              .filter((m) => matchIds.includes(m.matchId))
              .sort((a, b) => (b.matchId > a.matchId ? 1 : -1))
              .map((match, index) => {
                const matchStats = player.matchesStats.find(
                  (m) => m.matchId === match.matchId
                );
                const firstTeamId = matchStats.teamId;
                const secondTeamId =
                  match.homeTeamId === firstTeamId
                    ? match.awayTeamId
                    : match.homeTeamId;
                const firstTeam = teams.find((t) => t.teamId === firstTeamId);
                const secondTeam = teams.find((t) => t.teamId === secondTeamId);
                const firstScore =
                  match.homeTeamId === firstTeamId
                    ? match.homeScore
                    : match.awayScore;
                const secondScore =
                  match.awayTeamId === firstTeamId
                    ? match.homeScore
                    : match.awayScore;

                return (
                  <MatchRow key={match.matchId} accent={(index + 1) % 2 === 0}>
                    <LeftSide>
                      <SpriteIcon item={firstTeam} height={18} />
                      <TeamName left>{firstTeam.teamName}</TeamName>
                    </LeftSide>
                    <MiddleDiv>{`${firstScore} - ${secondScore}`}</MiddleDiv>
                    <RightSide>
                      <TeamName>{secondTeam.teamName}</TeamName>
                      <SpriteIcon item={secondTeam} height={18} />
                    </RightSide>
                    <StatsDiv>{`${matchStats.goals} goal${
                      matchStats.goals === 0 || matchStats.goals > 1 ? "s" : ""
                    }`}</StatsDiv>
                    <StatsDiv>{`${formatPlayerPitchTime(
                      matchStats.timeOnPitch
                    )}`}</StatsDiv>
                  </MatchRow>
                );
              })}
          </MatchesWrapper>
        </ContentWrapper>
      )}
    </Container>
  );
};

export default WkPlayerCompetition;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;
const ToggleVisible = styled.div`
  display: flex;
  margin-left: auto;
`;

const ContentWrapper = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
`;

const MatchesWrapper = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
  border-top: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
`;

const StatsDiv = styled.div`
  display: flex;
  width: 50px;
  justify-content: right;
  padding-left: 5px;
  font-size: 12px;
`;

const MatchRow = styled.div`
  display: flex;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 5px;
  align-items: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
`;

const LeftSide = styled.div`
  display: flex;
  width: 200px;
  align-items: center;
`;

const RightSide = styled.div`
  display: flex;
  width: 200px;
  align-items: center;
  margin-right: auto;
`;

const TeamName = styled.div`
  display: flex;
  width: 100%;
  justify-content: ${(props) => (props.left ? "flex-start" : "flex-end")};
  margin-left: ${(props) => (props.left ? "5px" : "auto")};
  padding: 5px;
  text-align: right;
`;

const MiddleDiv = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100px;
  font-size: 14px;
`;

const CompetitionRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
  align-items: center;
  height: 40px;
  padding-left: 5px;
`;

const CompetitionTitle = styled.div`
  display: flex;
  color: white;
  font-size: 20px;
  text-decoration: none;
  white-space: nowrap;
  margin-left: 5px;
  cursor: pointer;
`;
