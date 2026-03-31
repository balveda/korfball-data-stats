import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { Audio } from "react-loader-spinner";

import { ViewList as ViewListIcon } from "@styled-icons/material/ViewList";
import { Apps as ViewTilesIcon } from "@styled-icons/material/Apps";
import { Sort as SortIcon } from "@styled-icons/material/Sort";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";

import useFetch from "../hooks/useFetch";

import MatchesTiles from "../components/MatchesTiles";
import MatchesListWithImage from "../components/MatchesListWithImage";

import LeaguesFilter from "../components/common/LeaguesFilter";
import DropDownSelector from "../components/common/DropDownSelector";
import IconWrapper from "../components/common/IconWrapper";
import PanelRow from "components/common/PanelRow";

import { matchesSortItems } from "../data/matchesSortObjects";

const INITIAL_NUMBER_OF_MATCHES = 9;

const Matches = ({ hideMatchViewOptions = false, limit }) => {
  const [viewType, setViewType] = useState("tiles");
  const [leagues, setLeagues] = useState();
  const [matches, setMatches] = useState([]);
  const [competitions, setCompetitions] = useState(null);
  const [sortItem, setSortItem] = useState(matchesSortItems[0]);
  const [teams, setTeams] = useState([]);
  const [showAllMatches, setShowAllMatches] = useState(false);

  const { response } = useFetch(
    `/api/matches/allCompleteMatches/${limit ? limit : ""}`
  );
  useEffect(() => {
    if (response) {
      setMatches(response.matches);
      setTeams(response.teams);
      setCompetitions(
        response.competitions.map((c) => {
          c.active = true;
          return c;
        })
      );
      setLeagues(response.leagues);
    }
  }, [response]);

  const handleSortChange = (newSortItem) => {
    setShowAllMatches(true);
    if (newSortItem) {
      setSortItem(newSortItem);
    }
  };

  const displayMatches = matches
    .filter((m) =>
      leagues
        .filter((l) => l.active)

        .map((l) => l.leagueId)
        .includes(m.leagueId)
    )
    .slice(0, showAllMatches ? matches.length : INITIAL_NUMBER_OF_MATCHES)
    .sort(sortItem.sortFunction);

  const handleLeagueFilter = (leagues) => {
    setLeagues(leagues);
  };

  return (
    <Container hideMatchViewOptions={hideMatchViewOptions}>
      {!matches && (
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
      )}
      {leagues && (
        <SelectSections>
          <SelectSection>
            <FilterLabel>Leagues: </FilterLabel>
            <LeaguesFilter
              leagues={leagues}
              handleLeagueFilter={handleLeagueFilter}
            />
          </SelectSection>
          <SelectSection>
            <IconWrapper size={30} notClickable>
              <SortIcon />
            </IconWrapper>
            <DropDownSelector
              items={matchesSortItems}
              itemKey="id"
              valueKey="label"
              placeholder="Sort"
              width={350}
              onChange={handleSortChange}
              initialItem={sortItem}
              idRref="sortMatches"
            />
          </SelectSection>
          {!hideMatchViewOptions && (
            <>
              <SelectSection>
                <ViewIconWrapper
                  size={30}
                  active={viewType === "list"}
                  clickable={viewType !== "list"}
                  onClick={() => setViewType("list")}
                >
                  <ViewListIcon />
                </ViewIconWrapper>
                <ViewIconWrapper
                  size={30}
                  active={viewType === "tiles"}
                  clickable={viewType !== "tiles"}
                  onClick={() => setViewType("tiles")}
                >
                  <ViewTilesIcon />
                </ViewIconWrapper>
              </SelectSection>
            </>
          )}
        </SelectSections>
      )}
      <MatchesContainer>
        {viewType === "tiles" && (
          <MatchesTiles
            matches={displayMatches}
            teams={teams}
            competitions={competitions}
            hideLastMatchWhenSmall={limit ? true : false}
          />
        )}
        {viewType === "list" && (
          <MatchesListWithImage
            matches={displayMatches}
            teams={teams}
            competitions={competitions}
          />
        )}
      </MatchesContainer>
      {!hideMatchViewOptions && !showAllMatches && (
        <PanelRow>
          <ShowMoreWrapper onClick={() => setShowAllMatches(true)}>
            <ShowMoreText>show all</ShowMoreText>
            <IconWrapper size={22} clickable>
              <MoreIcon />
            </IconWrapper>
          </ShowMoreWrapper>
        </PanelRow>
      )}
    </Container>
  );
};

export default Matches;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  height: 100%;
  padding: ${(props) =>
    props.hideMatchViewOptions ? "10px 5px 5px 5px" : "60px 5px 5px 5px"};
  min-height: ${(props) =>
    props.hideMatchViewOptions ? "100%" : "calc(100vh - 50px)"};
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  background-color: ${(props) => props.theme.colours.mainPageBackground};
`;

const ShowMoreWrapper = styled.div`
  display: flex;
  align-items: center;
  padding: 5px;
  min-height: 40px;
  margin: 0 auto;
  justify-content: center;
  cursor: pointer;
`;

const ShowMoreText = styled.div`
  display: flex;
  align-items: center;
  margin-right: 5px;
`;

const ViewIconWrapper = styled(IconWrapper)`
  opacity: ${(props) => (props.active ? 1 : 0.5)};
`;

const SelectSections = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  font-size: 22px;
  padding: 5px;
  margin: 10px 0;
  align-items: center;
  justify-content: space-between;
  @media (${(props) => props.theme.device.laptop}) {
    flex-direction: row;
  }
`;

const FilterLabel = styled.div`
  display: flex;
  align-items: center;
  margin-right: 5px;
  font-size: 14px;
  padding: 5px;
`;

const MatchesContainer = styled.div`
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
  align-items: center;
  width: 100%;
  justify-content: flex-start;
  @media (${(props) => props.theme.device.laptop}) {
    flex-direction: row;
  }
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

const SelectSection = styled.div`
  display: flex;
  margin-bottom: 5px;
  align-items: center;
`;
