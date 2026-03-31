import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useParams } from "react-router-dom";

import { useUiState } from "../context/UiContext";

import { Audio } from "react-loader-spinner";

import { KeyboardArrowUp as LessIcon } from "@styled-icons/material/KeyboardArrowUp";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";

import useFetch from "../hooks/useFetch";
import SEO from "../components/common/HelmetSEO";
import KlPlayersPanel from "../components/KlPlayersPanel";
import KlMatchStatisticsSummaryPanel from "../components/KlMatchStatisticsSummaryPanel";
import MatchCharts from "../components/MatchCharts";
import MatchStatisticsScoreboard from "../components/MatchStatisticsScoreboard";

import IconWrapper from "components/common/IconWrapper";

import KlMatchStatisticsDivisionsPanel from "../components/KlMatchStatisticsDivisionsPanel";
import MatchPeriodsFilter from "components/common/MatchPeriodsFilter";

import { createOrdinal } from "../utils/formatText";

import { getDivisionsStats } from "../utils/klTeamsFunctions";
import { getUpdatedTeams } from "../utils/klTeamsFunctions";
import { getPlayersStats } from "../utils/klPlayersFunctions";

const initialSections = [
  { sectionId: "summary", sectionTitle: "Match summary", showSection: false },
  {
    sectionId: "players",
    sectionTitle: "Players",
    showSection: false,
  },
  { sectionId: "divisions", sectionTitle: "Divisions", showSection: false },
  {
    sectionId: "matchCharts",
    sectionTitle: "Match charts",
    showSection: true,
  },
];

const addTeamColourAndDataTypeToData = ({ teams, data, dataType }) =>
  data.map((d) => {
    const team = teams.find((t) => t.teamId === d.teamId);
    d.colour = team.shotColour ? team.shotColour : team.colour;
    d.dataType = dataType;
    return d;
  });

const KlMatchStatitics = () => {
  const { matchId } = useParams();
  const [divisions, setDivisions] = useState([]);
  const [sections, setSections] = useState(initialSections);

  const uiState = useUiState();
  const [teams, setTeams] = useState();
  const [match, setMatch] = useState();
  const [players, setPlayers] = useState();
  const [allActions, setAllActions] = useState();
  const [actions, setActions] = useState();
  const [matchPeriodObjects, setMatchPeriodObjects] = useState([]);
  const { response, error, isLoading } = useFetch(`/api/match/view/${matchId}`);

  const handleShowHideSection = ({ sectionId, newShow }) => {
    setSections((prevSections) => [
      ...prevSections.map((section) => {
        section.showSection =
          section.sectionId === sectionId ? newShow : section.showSection;
        return section;
      }),
    ]);
  };

  useEffect(() => {
    if (response && response.error) {
      return;
    }
    if (response && !allActions) {
      const { actions, match } = response;
      const teams = addTeamColourAndDataTypeToData({
        teams: response.teams,
        data: response.teams,
        dataType: "teams",
      });
      setTeams(getUpdatedTeams({ teams, actions }));

      const matchPeriods = actions
        .reduce(
          (acc, val) =>
            acc.includes(val.matchPeriod) ? acc : [...acc, val.matchPeriod],
          []
        )
        .sort((a, b) => (b > a ? -1 : 1));
      const matchPeriodType = matchPeriods.length > 3 ? "Quarter" : "Half";
      setMatchPeriodObjects(
        matchPeriods.map((matchPeriod) => {
          return {
            matchPeriodId: matchPeriod,
            active: true,
            label: `${createOrdinal(
              matchPeriod
            )} ${matchPeriodType.toUpperCase()}`,
            shortLabel: `${matchPeriodType
              .charAt(0)
              .toUpperCase()}${matchPeriod}`,
          };
        })
      );
      setAllActions(actions);
      setMatch(match);
    }
  }, [allActions, response]);

  useEffect(() => {
    if (allActions && response) {
      setActions(
        allActions.filter((a) =>
          matchPeriodObjects
            .filter((m) => m.active)
            .map((m) => m.matchPeriodId)
            .includes(a.matchPeriod)
        )
      );
      setPlayers(
        getPlayersStats({
          players: response.players,
          actions: allActions.filter((a) =>
            matchPeriodObjects
              .filter((m) => m.active)
              .map((m) => m.matchPeriodId)
              .includes(a.matchPeriod)
          ),
        })
      );
      setDivisions(
        getDivisionsStats({
          actions: allActions.filter((a) =>
            matchPeriodObjects
              .filter((m) => m.active)
              .map((m) => m.matchPeriodId)
              .includes(a.matchPeriod)
          ),
        })
      );
    }
  }, [allActions, matchPeriodObjects, response]);

  const activeMatchPeriodObjects = matchPeriodObjects.filter((m) => m.active);

  const activeMatchPeriods = activeMatchPeriodObjects.length
    ? activeMatchPeriodObjects.map((m) => m.matchPeriodId)
    : null;

  const filteredlabel = activeMatchPeriodObjects.length
    ? activeMatchPeriods.length === matchPeriodObjects.length
      ? null
      : `Showing${activeMatchPeriodObjects.map(
          (m) => ` ${activeMatchPeriodObjects > 1 ? m.shortLabel : m.label} `
        )}`
    : null;
  if (error) {
    return <Container>There was an error loading the data</Container>;
  }
  if (!error && (!response || isLoading || !match || !teams || !actions)) {
    return (
      <Container>
        <CentreWrapper
          windowHeight={uiState.windowHeight}
          windowWidth={uiState.windowWidth}
        >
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
      </Container>
    );
  }

  return (
    <Container>
      <SEO
        title={match.gameName}
        description={match.matchDescription}
        url={window.document.location}
      />

      <MatchStatisticsScoreboard actions={actions} teams={teams} />

      <MatchPeriodsFilter
        matchPeriods={matchPeriodObjects}
        setMatchPeriodObjects={setMatchPeriodObjects}
      />
      {sections.map((section) => {
        const { sectionId, showSection, sectionTitle } = section;
        return (
          <Section key={sectionId}>
            <SectionHeader>
              <SectionHeaderText>{sectionTitle}</SectionHeaderText>
              <FilteredLabel>{filteredlabel}</FilteredLabel>
              <MoreLessIconWrapper
                size={34}
                onClick={() =>
                  handleShowHideSection({ sectionId, newShow: !showSection })
                }
              >
                {showSection ? <LessIcon /> : <MoreIcon />}
              </MoreLessIconWrapper>
            </SectionHeader>
            <SectionContent>
              {teams && sectionId === "summary" && showSection && (
                <KlMatchStatisticsSummaryPanel
                  teams={teams}
                  actions={actions}
                />
              )}
              {teams && sectionId === "players" && showSection && (
                <KlPlayersPanel
                  actions={actions}
                  allActions={allActions}
                  teams={teams}
                  players={players}
                  showHeader={false}
                  noScroll={true}
                  showNumberOfPlayers={8}
                  linkPlayers={false}
                />
              )}
              {response &&
                match &&
                sectionId === "divisions" &&
                showSection && (
                  <DivisionsWrapper>
                    <KlMatchStatisticsDivisionsPanel
                      teams={teams}
                      basePlayers={response.players}
                      actions={actions}
                      allActions={allActions}
                      divisions={divisions}
                      match={match}
                      showAllDivisions={true}
                      showHeader={false}
                      linkPlayers={false}
                    />
                  </DivisionsWrapper>
                )}
              {match && sectionId === "matchCharts" && showSection && (
                <MatchCharts
                  actions={actions}
                  teams={teams}
                  chartMinWidth={300}
                  match={match}
                  fullWidth={true}
                  players={players}
                  allowPlayFromShot={false}
                  noScroll={true}
                  showHeader={false}
                  dataType="klData"
                />
              )}
            </SectionContent>
          </Section>
        );
      })}
    </Container>
  );
};

export default KlMatchStatitics;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  margin: 0 auto;
  min-height: calc(100vh - 50px);
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  width: 100%;
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.mainBackground};
  padding: 64px 10px 5px 5px;
  align-items: center;
  flex-grow: 1;
  @media (${(props) => props.theme.device.laptop}) {
    padding: 70px 5px 5px 5px;
  }
`;

const Section = styled.div`
  display: flex;
  position: relative;
  flex-direction: column;
  border-radius: 5px;
  padding: 5px;
  margin-bottom: 5px;
  font-size: 20px;
  width: 100%;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity10};
S`;

const SectionHeader = styled.div`
  display: flex;
  width: 100%;
  padding: 5px;
  align-items: center;
`;

const SectionHeaderText = styled.div`
  display: flex;
`;

const DivisionsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 5px;
  margin: 5px 0 0 0;
`;

const SectionContent = styled.div`
  display: flex;
  width: 100%;
  height: 100%;
  overflow: hidden;
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: ${(props) => props.windowHeight / 2 - 50}px;
  left: ${(props) => props.windowWidth / 2 - 50}px;
`;

const MoreLessIconWrapper = styled(IconWrapper)`
  position: absolute;
  top: 0;
  right: 4px;
`;

const FilteredLabel = styled.div`
  display: flex;
  margin-left: 10px;
  font-size: 12px;
  text-transform: uppercase;
  opactiy: 0.8;
  align-items: center;
`;
