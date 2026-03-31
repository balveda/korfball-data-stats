import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useParams } from "react-router-dom";
import { Audio } from "react-loader-spinner";

import useFetch from "../hooks/useFetch";
import { useUiState, useDispatchUiState } from "context/UiContext";

import { ViewList as ViewListIcon } from "@styled-icons/material/ViewList";
import { Apps as ViewTilesIcon } from "@styled-icons/material/Apps";

import IconWrapper from "../components/common/IconWrapper";
import Tabs from "components/common/Tabs";

import ListSelector from "../components/common/ListSelector";
import WkMatchesList from "../components/WkMatchesList";
import MatchesListWithImage from "../components/MatchesListWithImage";

import { dayOfYear, compareDates } from "../utils/commentaryHelperFunctions";

import CompetitionHeader from "./../components/common/CompetitionHeader";
import MatchesTiles from "./../components/MatchesTiles";
import SEO from "./../components/common/HelmetSEO";
import CommentaryCompetitionPlayersList from "components/commentary/CommentaryCompetitionPlayersList";
import { SET_SELECTED_COMPETITION_TAB_ID } from "context/uiStateTypes";
import CompetitionRankings from "components/commentary/CompetitionRanking";
import CompetitionPools from "components/commentary/CompetitionPools";

const Competition = () => {
  const uiState = useUiState();
  const dispatchUiState = useDispatchUiState();
  const tabs = uiState.competitionTabs;
  const selectedTopLevelTab = tabs.find((t) => t.selected);
  const { competitionId: competitionIdString } = useParams();
  const competitionId = parseInt(competitionIdString);
  const [competition, setCompetition] = useState();
  const [matches, setMatches] = useState();
  const [teams, setTeams] = useState();
  const [matchDays, setMatchDays] = useState();
  const [matchDay, setMatchDay] = useState();
  const [selectedTeamId, setSelectedTeamId] = useState();
  const [viewType, setViewType] = useState("list");
  const apiUrl = `/api/competitions/competition/${competitionId}`;
  const { response } = useFetch(apiUrl);

  const handleTeamChange = (team) => {
    if (team) {
      setSelectedTeamId(team.teamId);
    } else {
      setSelectedTeamId(null);
    }
  };

  useEffect(() => {
    if (response && !competition) {
      setCompetition(response.competition);
      setTeams(response.teams);
      setMatches(response.matches.sort(compareDates));
      if (response.competition.leagueId === "wk") {
        const matchDays = response.matches
          .map((wkMatch) => {
            wkMatch.dayOfYear = dayOfYear(wkMatch.date);

            return wkMatch;
          })
          .reduce((acc, val) => {
            if (!acc.find((a) => a.dayOfYear === val.dayOfYear)) {
              acc.push({ dayOfYear: val.dayOfYear, date: val.date });
            }
            return acc;
          }, [])
          .sort((a, b) => a.dayOfYear - b.dayOfYear)
          .map((matchDay, index) => {
            matchDay.dayIndex = index + 1;
            return matchDay;
          })
          .sort((a, b) => a.dayIndex - b.dayIndex);
        const currentDayOfYear = dayOfYear(Date.now());
        let selectedDayIndex = 1;
        if (matchDays.find((d) => d.dayOfYear === currentDayOfYear)) {
          selectedDayIndex = matchDays.reduce((acc, val) => {
            return !acc && val.dayOfYear === currentDayOfYear
              ? val.dayIndex
              : acc;
          }, null);
        }
        setMatchDays(matchDays);
        setMatchDay(matchDays.find((d) => d.dayIndex === selectedDayIndex));
      }
    }
  }, [competition, response]);

  if (!competition) {
    return (
      <CentreWrapper>
        <Audio
          height="100"
          width="100"
          color="#4fa94d"
          ariaLabel="audio-loading"
          wrapperStyle={{}}
          wrapperClass="wrapper-class"
          visible={true}
        />
      </CentreWrapper>
    );
  }

  const leagueType = competition.league;

  let displayMatches;

  switch (leagueType) {
    case "wk": {
      if (selectedTeamId) {
        displayMatches = matches.filter((m) =>
          [m.homeTeamId, m.awayTeamId].includes(selectedTeamId)
        );
      } else {
        displayMatches = matchDay
          ? matches.filter((m) => m.dayOfYear === matchDay.dayOfYear)
          : matches;
      }
      break;
    }
    default:
      displayMatches = matches;
  }

  const handleSelectTopLevelTabId = (newTabId) => {
    dispatchUiState({
      type: SET_SELECTED_COMPETITION_TAB_ID,
      payload: { tabId: newTabId },
    });
  };

  return (
    <Container>
      <SEO
        title={competition.competitionTitle}
        description={competition.competitionDescription}
        url={window.document.location}
        imageUrl={`https://korfdata.s3.eu-central-1.amazonaws.com${competition.featuredImage}`}
      />
      {competition.featuredImage && (
        <FeaturedImageWrapper
          aspectRatio={
            competition.featuredImageWidth
              ? `${competition.featuredImageWidth} / ${competition.featuredImageHeight}`
              : null
          }
        >
          <Image
            src={`https://korfdata.s3.eu-central-1.amazonaws.com${competition.featuredImage}`}
          />
        </FeaturedImageWrapper>
      )}
      <CompetitionHeader competition={competition} noLink={true} />
      {competition && competition.leagueId === "wk" && (
        <Tabs
          tabs={tabs.filter((tab) => {
            if (selectedTopLevelTab.tabId === tab.tabId) return true;
            switch (tab.tabId) {
              case "players":
                return true;
              case "pools":
                return competition.poolRanking.length;
              case "ranking":
                return competition.competitionRanking?.length;
              default:
                return true;
            }
          })}
          setCurrentTabId={handleSelectTopLevelTabId}
          tabLevel={1}
        />
      )}
      {selectedTopLevelTab.tabId === "matches" && (
        <MatchesSection>
          <SelectRow>
            {competition.leagueId && (
              <TagsSection>
                {!selectedTeamId &&
                  matchDays &&
                  matchDays.map((day) => {
                    return (
                      <MetaButton
                        active={day.dayIndex === matchDay.dayIndex}
                        onClick={() => setMatchDay(day)}
                        key={day.dayOfYear}
                        activeColour={competition.colour}
                      >
                        <ButtonText>{`Day ${day.dayIndex}`}</ButtonText>
                      </MetaButton>
                    );
                  })}
              </TagsSection>
            )}
            {leagueType === "wk" && (
              <SelectSection>
                <ListSelector
                  items={teams}
                  itemKey="teamId"
                  valueKey="teamName"
                  width={400}
                  placeholder="Select team"
                  onChange={handleTeamChange}
                  idRef="team"
                />
              </SelectSection>
            )}
            {false && leagueType !== "wk" && (
              <SelectSection>
                <ViewIconWrapper
                  size={30}
                  active={viewType === "list"}
                  notClickable={viewType === "list"}
                  onClick={() => setViewType("list")}
                >
                  <ViewListIcon />
                </ViewIconWrapper>
                <ViewIconWrapper
                  size={30}
                  active={viewType === "tiles"}
                  notClickable={viewType === "tiles"}
                  onClick={() => setViewType("tiles")}
                >
                  <ViewTilesIcon />
                </ViewIconWrapper>
              </SelectSection>
            )}
          </SelectRow>
          {matchDays && <FiltersSection></FiltersSection>}
          {!selectedTeamId && matchDay && (
            <DayHeader colour={competition.colour}>{`Day ${
              matchDay.dayIndex
            } - ${new Date(matchDay.date).toLocaleString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}`}</DayHeader>
          )}
          {leagueType !== "wk" && (
            <MatchesContainer>
              {viewType === "list" ? (
                <MatchesListWithImage
                  matches={matches}
                  teams={teams}
                  competitions={[competition]}
                />
              ) : (
                <MatchesTiles
                  matches={matches}
                  teams={teams}
                  competitions={[competition]}
                  showCompetition={false}
                />
              )}
            </MatchesContainer>
          )}
          {leagueType === "wk" &&
            displayMatches &&
            matchDays &&
            displayMatches.map((match, index) => {
              if (match.capturedMatch) {
                return (
                  <MatchesListWithImage
                    key={match.matchId}
                    matches={[
                      {
                        ...match.capturedMatch,
                        dayOfYear: dayOfYear(match.capturedMatch.date),
                      },
                    ]}
                    teams={teams}
                    competitions={[competition]}
                    listIndex={index}
                    showDayHeaders={!!selectedTeamId}
                    matchDays={matchDays}
                  />
                );
              } else {
                return (
                  <WkMatchesList
                    key={match.matchId}
                    wkMatches={[match]}
                    teams={teams}
                    showDayHeaders={!!selectedTeamId}
                    competition={competition}
                    matchDays={matchDays}
                  />
                );
              }
            })}
          {displayMatches.length === 0 && (
            <DayWrapper>
              No matches to show - Competition information will appear here
            </DayWrapper>
          )}
        </MatchesSection>
      )}
      {selectedTopLevelTab.tabId === "players" &&
        teams &&
        competition?.leagueId === "wk" && (
          <PlayersSection>
            <CommentaryCompetitionPlayersList
              competition={competition}
              teams={teams}
              selectedTeamId={null}
            />
          </PlayersSection>
        )}
      {selectedTopLevelTab.tabId === "ranking" && teams && (
        <CompetitionRankings competition={competition} teams={teams} />
      )}
      {selectedTopLevelTab.tabId === "pools" && teams && (
        <CompetitionPools competition={competition} teams={teams} />
      )}
    </Container>
  );
};
export default Competition;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  margin: 0 auto;
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  color: ${(props) => props.theme.colours.mainColour};
  align-items: center;
  padding-top: 70px;
  min-height: 100vh * 2;
`;

const FeaturedImageWrapper = styled.div`
  display: flex;
  width: 100%;
  aspect-ratio: ${(props) => (props.aspectRatio ? props.aspectRatio : null)};
`;

const MatchesSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const PlayersSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const FiltersSection = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  @media (min-width: 1220px) {
    flex-direction: row-reverse;
    justify-content: space-between;
  }
`;

const SelectSection = styled.div`
  display: flex;
  flex-direction: row;
  font-size: 22px;
  padding: 5px;
  align-items: center;
  color: white;
`;

const TagsSection = styled.div`
  display: flex;
  flex-direction: row;
  font-size: 22px;
  padding: 5px;
  align-items: center;
  color: white;
`;

const Image = styled.img`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const DayWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: auto;
  align-items: center;
  font-size: 25px;
  opacity: 0.7;
  padding: 10px;
`;

const DayHeader = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  background-color: ${(props) => (props.colour ? props.colour : "")};
  color: white;
  padding: 10px 10px;
  margin: 10px 0;
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid
    ${(props) =>
      props.active ? props.theme.colours.whiteOpacity80 : "transparent"};
  opacity: ${(props) => (props.active ? 1 : 0.8)};

  text-decoration: none;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) =>
    props.active ? props.activeColour : props.theme.colours.buttonBackground};
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
`;

const ButtonText = styled.div`
  display: flex;
  width: 100%;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
  justify-content: center;
  text-align: center;
`;

const SelectRow = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  font-size: 22px;
  padding: 5px;
  margin: 10px 0;
  align-items: center;
  justify-content: space-between;
  @media (min-width: 820px) {
    flex-direction: row;
  }
  color: white;
`;

const ViewIconWrapper = styled(IconWrapper)`
  opacity: ${(props) => (props.active ? 1 : 0.5)};
`;

const MatchesContainer = styled.div`
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
  align-items: center;
  width: 100%;
  justify-content: flex-start;
  @media (min-width: 768px) {
    flex-direction: row;
    justify-content: space-between;
  }
`;
