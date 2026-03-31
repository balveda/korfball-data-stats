import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useSearchParams, Link } from "react-router-dom";

import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";
import { ExpandMore as SortUpIcon } from "@styled-icons/material/ExpandMore";
import { ExpandLess as SortDownIcon } from "@styled-icons/material/ExpandLess";

import { teamBasicStatTypeObjects } from "../data/statTypeObjects";

import IconWrapper from "./common/IconWrapper";
import SpriteIcon from "./common/SpriteIcon";

const AllTeamsTable = ({ teams }) => {
  const [searchParams] = useSearchParams();
  teams.map((team) => {
    team.link = `/team/${team.teamUrl}`;
    return team;
  });
  const [numberOfItemsToShow, setNumberOfItemsToShow] = useState(15);
  const [sortObject, setSortObject] = React.useState({
    sortField: "goals",
    sortDirection: "down",
  });
  useEffect(() => {
    if (searchParams.get("showAll")) {
      setNumberOfItemsToShow(9999999);
    }
  }, [searchParams]);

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
      <TeamsTable>
        <TeamTableHeader>
          <TeamName />
          <TeamRowRight>
            {teamBasicStatTypeObjects.map((statTypeObject) => {
              return (
                <StatDiv
                  key={statTypeObject.statType}
                  onClick={() => handleSortClicked(statTypeObject.valueField)}
                  sorted={sortField === statTypeObject.statType}
                >
                  <StatLabel>{statTypeObject.statLabel}</StatLabel>
                  <SortIconWrapper>
                    {sortField === statTypeObject.statType &&
                      sortDirection === "down" && <SortUpIcon />}
                    {sortField === statTypeObject.statType &&
                      sortDirection === "up" && <SortDownIcon />}
                  </SortIconWrapper>
                </StatDiv>
              );
            })}
          </TeamRowRight>
        </TeamTableHeader>
        {[...teams]
          .sort((a, b) =>
            sortDirection === "up"
              ? a[sortField] > b[sortField]
                ? 1
                : -1
              : a[sortField] > b[sortField]
              ? -1
              : 1
          )
          .slice(0, numberOfItemsToShow)
          .map((team, index) => {
            return (
              <TeamRow
                key={team.wkTeamId}
                accent={index % 2 === 0}
                data-test-id="teamData"
              >
                <LogoWrapper>
                  <SpriteIcon item={team} height={20} />
                </LogoWrapper>
                <TeamName to={team.link}>{team.teamName}</TeamName>
                <TeamRowRight>
                  {teamBasicStatTypeObjects.map((statTypeObject) => {
                    return (
                      <StatDiv key={`statValue${statTypeObject.statType}`}>
                        <StatValue data-test-id={statTypeObject.statType}>
                          {statTypeObject.format(
                            team[statTypeObject.valueField]
                          )}
                        </StatValue>
                      </StatDiv>
                    );
                  })}
                </TeamRowRight>
              </TeamRow>
            );
          })}
        {numberOfItemsToShow < teams.length && (
          <TeamRow>
            <ShowMoreWrapper onClick={() => handleShowAll()}>
              <ShowMoreText>show all</ShowMoreText>
              <IconWrapper size={22}>
                <MoreIcon />
              </IconWrapper>
            </ShowMoreWrapper>
          </TeamRow>
        )}
      </TeamsTable>
    </Container>
  );
};

export default AllTeamsTable;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto 0 auto;
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth / 2}px;
  background-color: ${(props) => props.theme.colours.buttonBackground};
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

const StatDiv = styled.div`
  display: flex;
  flex-direction: row;
  width: 45px;
  align-items: center;
  justify-items: right;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  padding-right: ${(props) => (props.clickable ? "0px" : "14px")};
`;

const StatValue = styled.div`
  display: flex;
  flex-direction: column;
  width: 45px;
  text-align: right;
`;

const StatLabel = styled.div`
  display: flex;
  flex-direction: column;
  width: 45px;
  text-align: right;
`;

const TeamsTable = styled.div`
  display: flex;
  flex-direction: column;
  margin: 10px auto 5px auto;
  width: 100%;
`;

const TeamRow = styled.div`
  display: flex;
  width: 100%;
  padding: 5px;
  align-items: center;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
`;

const TeamTableHeader = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  color: white;
  background-color: ${(props) => props.theme.colours.navbarBackground};
  padding: 5px;
  border-radius: 0;
  font-size: 14px;
`;

const TeamName = styled(Link)`
  display: flex;
  align-items: center;
  margin-right: auto;
  text-decoration: none;
  outline: none;
  color: ${(props) => props.theme.colours.mainColour};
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

const TeamRowRight = styled.div`
  display: flex;
  align-items: center;
  margin-left: auto;
`;

const LogoWrapper = styled.div`
  display: flex;
  margin: 5px;
  margin-left: ${(props) => (props.noLeftMargin ? 0 : "5px")};
  align-items: center;
  justify-content: center;
  overflow: hidden;
`;
