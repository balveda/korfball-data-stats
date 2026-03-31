import React, { useState } from "react";
import styled from "styled-components";

import { KeyboardArrowUp as LessIcon } from "@styled-icons/material/KeyboardArrowUp";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";

import PlayersPanel from "../PlayersPanel";
import MatchStatisticsSummaryPanel from "../MatchStatisticsSummaryPanel";
import MatchCharts from "../MatchCharts";

import IconWrapper from "components/common/IconWrapper";

import MatchPeriodsFilter from "components/common/MatchPeriodsFilter";

import { createOrdinal } from "../../utils/formatText";

// import { getDivisionsStats } from "../utils/updateStatsFunctions";
import { getUpdatedTeams } from "../../utils/teamsFunctions";
import { getUpdatedPlayers } from "../../utils/playersFunctions";

const initialSections = [
  { sectionId: "summary", sectionTitle: "Match summary", showSection: true },
  {
    sectionId: "players",
    sectionTitle: "Players",
    showSection: true,
  },
  { sectionId: "divisions", sectionTitle: "Divisions", showSection: true },
  {
    sectionId: "matchCharts",
    sectionTitle: "Match charts",
    showSection: false,
  },
];

const WkCommentaryLiveStatistics = (props) => {
  const { match, taggedMatch } = props;
  match.matchPeriods = 2;
  const [sections, setSections] = useState(initialSections);

  const allActions = props.taggedActions;
  const [matchPeriodObjects, setMatchPeriodObjects] = useState(
    props.taggedActions
      .reduce(
        (acc, val) =>
          acc.includes(val.matchPeriod) ? acc : [...acc, val.matchPeriod],
        []
      )
      .sort((a, b) => (b > a ? -1 : 1))
      .map((matchPeriod, index) => {
        const matchPeriodType = match.matchPeriods === 4 ? "Quarter" : "Half";
        return {
          matchPeriodId: matchPeriod,
          active: true,
          label:
            index < match.matchPeriods
              ? `${createOrdinal(matchPeriod)} ${matchPeriodType.toUpperCase()}`
              : `GG-${index - match.matchPeriods + 1}`,
          shortLabel:
            index < match.matchPeriods
              ? `${matchPeriodType.charAt(0).toUpperCase()}${matchPeriod}`
              : `GG-${index - match.matchPeriods + 1}`,
        };
      })
  );

  const handleShowHideSection = ({ sectionId, newShow }) => {
    setSections((prevSections) => [
      ...prevSections.map((section) => {
        section.showSection =
          section.sectionId === sectionId ? newShow : section.showSection;
        return section;
      }),
    ]);
  };

  const activeMatchPeriodObjects = matchPeriodObjects.filter((m) => m.active);

  const activeMatchPeriods = activeMatchPeriodObjects.map(
    (m) => m.matchPeriodId
  );

  const lastPeriodActive = matchPeriodObjects.length
    ? matchPeriodObjects[matchPeriodObjects.length - 1].active
    : null;

  const actions = allActions.filter(
    (a) =>
      activeMatchPeriods.includes(a.matchPeriod) ||
      (a.matchPeriod > matchPeriodObjects.length && lastPeriodActive)
  );

  const filteredlabel =
    activeMatchPeriods.length === matchPeriodObjects.length
      ? null
      : `Showing${activeMatchPeriodObjects.map(
          (m) => ` ${activeMatchPeriodObjects > 1 ? m.shortLabel : m.label} `
        )}`;

  const teams = getUpdatedTeams({
    teams: JSON.parse(JSON.stringify(props.teams)).map((t) => {
      t.teamId =
        t.teamId === taggedMatch.wkHomeTeamId
          ? taggedMatch.homeTeamId
          : taggedMatch.aAwayTeamId;
      t.shotColour = t.colour;
      return t;
    }),
    actions,
  });
  const players = getUpdatedPlayers({
    players: props.players,
    actions,
    allActions: actions,
  });
  return (
    <Container>
      {matchPeriodObjects.length > 1 && (
        <MatchPeriodsFilter
          matchPeriods={matchPeriodObjects}
          setMatchPeriodObjects={setMatchPeriodObjects}
        />
      )}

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
                <MatchStatisticsSummaryPanel
                  teams={teams}
                  actions={actions}
                  players={players}
                />
              )}
              {teams && sectionId === "players" && showSection && (
                <PlayersPanel
                  actions={actions}
                  allActions={allActions}
                  teams={teams}
                  players={teams}
                  showHeader={false}
                  noScroll={true}
                  showNumberOfPlayers={players.length}
                  linkPlayers={false}
                />
              )}
              {match && sectionId === "matchCharts" && showSection && (
                <MatchCharts
                  actions={actions}
                  teams={teams}
                  chartMinWidth={300}
                  match={match}
                  fullWidth={true}
                  players={players}
                  allowPlayFromShot={true}
                  noScroll={true}
                  showHeader={false}
                />
              )}
            </SectionContent>
          </Section>
        );
      })}
    </Container>
  );
};

export default WkCommentaryLiveStatistics;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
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

const SectionContent = styled.div`
  display: flex;
  width: 100%;
  height: 100%;
  overflow: hidden;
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
