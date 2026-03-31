import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import Switch from "react-switch";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";
import { ExpandMore as SortUpIcon } from "@styled-icons/material/ExpandMore";
import { ExpandLess as SortDownIcon } from "@styled-icons/material/ExpandLess";

import useFetch from "../hooks/useFetch";

import { Audio } from "react-loader-spinner";

import ListSelector from "./common/ListSelector";
import { TeamToken } from "./common/Tokens";
import IconWrapper from "./common/IconWrapper";

import { wkTeamsStatTypeObjects } from "../data/statTypeObjects";

const WkTeams = () => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState();
  const { response } = useFetch(`/api/teams/get-all-wk-teams`);
  const [showOnlyNationalTeams, setShowOnlyNationalTeams] = useState(true);
  const [numberOfItemsToShow, setNumberOfItemsToShow] = useState(15);
  const [sortObject, setSortObject] = React.useState({
    sortField: "matches",
    sortDirection: "down",
  });

  useEffect(() => {
    if (response && !teams) {
      setTeams(
        response.wkTeams.map((team) => {
          Object.assign(team, team.wkStats);
          return team;
        })
      );
    }
  }, [response, teams]);

  const handleTeamChange = (team) => {
    if (team) {
      navigate(`/wkTeam/${team.teamUrl}`);
    }
  };

  const sortFunction = (a, b) =>
    sortDirection === "up"
      ? a[sortField] > b[sortField]
        ? 1
        : -1
      : a[sortField] > b[sortField]
      ? -1
      : 1;

  const handleSortClicked = (sortFieldClicked) => {
    setSortObject({
      sortField: sortFieldClicked,
      sortDirection:
        sortFieldClicked === sortObject.sortField
          ? sortObject.sortDirection === "up"
            ? "down"
            : "up"
          : sortObject.sortDirection,
    });
  };

  const handleShowAll = () => {
    setNumberOfItemsToShow(9999999);
  };

  const { sortField, sortDirection } = sortObject;
  return (
    <Container>
      {!teams && (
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
      {teams && (
        <SelectRow>
          <ListSelector
            items={teams}
            itemKey="wkTeamId"
            valueKey="teamName"
            width={400}
            placeholder="Search for team"
            onChange={handleTeamChange}
            idRef="team"
          />
        </SelectRow>
      )}
      <FilterRow>
        <Label>Show only national teams</Label>
        <ToggleSwitch
          uncheckedIcon={false}
          checkedIcon={false}
          height={24}
          width={50}
          onChange={(e) => setShowOnlyNationalTeams(e)}
          checked={showOnlyNationalTeams}
        />
      </FilterRow>
      {teams && (
        <HeaderRow>
          <TeamWrapper />
          <TeamRowRight>
            {wkTeamsStatTypeObjects.map((statTypeObject) => {
              return (
                <HeaderStatDiv
                  key={statTypeObject.statType}
                  onClick={() => handleSortClicked(statTypeObject.valueField)}
                  sorted={sortField === statTypeObject.statType}
                  hideWhenSmall={statTypeObject.hideWhenSmall}
                >
                  <SortIconWrapper>
                    {sortField === statTypeObject.statType &&
                      sortDirection === "down" && <SortUpIcon />}
                    {sortField === statTypeObject.statType &&
                      sortDirection === "up" && <SortDownIcon />}
                  </SortIconWrapper>
                  <StatLabel>{statTypeObject.statLabel}</StatLabel>
                </HeaderStatDiv>
              );
            })}
          </TeamRowRight>
        </HeaderRow>
      )}
      {teams &&
        teams
          .filter((t) => !showOnlyNationalTeams || t.seniorInternationalTeam)
          .sort(sortFunction)
          .slice(0, numberOfItemsToShow)
          .map((team, index) => {
            return (
              <Row key={team.teamId} accent={index % 2 === 0}>
                <TeamWrapper onClick={() => handleTeamChange(team)}>
                  <TeamToken team={team} showFullName={true} />
                </TeamWrapper>
                <TeamRowRight>
                  {wkTeamsStatTypeObjects.map((statTypeObject) => {
                    return (
                      <StatValue
                        key={statTypeObject.statType}
                        hideWhenSmall={statTypeObject.hideWhenSmall}
                      >
                        {statTypeObject.format(team[statTypeObject.valueField])}
                      </StatValue>
                    );
                  })}
                </TeamRowRight>
              </Row>
            );
          })}
      {teams && numberOfItemsToShow < teams.length && (
        <Row>
          <ShowMoreWrapper onClick={() => handleShowAll()}>
            <ShowMoreText>show all</ShowMoreText>
            <IconWrapper size={22}>
              <MoreIcon />
            </IconWrapper>
          </ShowMoreWrapper>
        </Row>
      )}
    </Container>
  );
};

export default WkTeams;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  max-width: ${(props) => (props.theme.layout.maxAppWidth * 2) / 3}px;
  margin: 0 auto;
  width: 100%;
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

const Row = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 10px 5px;
  align-items: center;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
`;

const FilterRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 5px;
  align-items: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
`;

const HeaderRow = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
`;

const HeaderStatDiv = styled.div`
  flex-direction: row;
  width: 50px;
  align-items: center;
  justify-content: flex-end;
  cursor: pointer;
  display: ${(props) => (props.hideWhenSmall ? "none" : "flex")};
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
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

const StatValue = styled.div`
  display: flex;
  flex-direction: column;
  width: 50px;
  text-align: right;
  display: ${(props) => (props.hideWhenSmall ? "none" : "flex")};
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

const SortIconWrapper = styled.div`
  display: flex;
  flex-direction: row;
  width: 24px;
  height: 24px;
  padding: 2px;
  cursor: pointer;
  align-items: center;
`;

const StatLabel = styled.div`
  display: flex;
  flex-direction: column;
  text-align: right;
`;

const TeamWrapper = styled.div`
  display: flex;
  align-items: center;
  margin-left: 5px;
  cursor: pointer;
  overflow: hidden;
`;

const TeamRowRight = styled.div`
  display: flex;
  align-items: center;
  margin-left: auto;
`;

const SelectRow = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  font-size: 22px;
  align-items: center;
  padding: 5px;
  justify-content: center;
  margin-top: 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
  @media (min-width: 820px) {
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

const ToggleSwitch = styled(Switch)`
  margin-top: 3px;
`;

const Label = styled.div`
  display: flex;
  margin: 0 10px 0 auto;
`;
