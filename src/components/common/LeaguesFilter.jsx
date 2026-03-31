import React from "react";
import styled from "styled-components";

import SpriteIcon from "./SpriteIcon";

export default function LeaguesFilter({
  leagues,
  handleLeagueFilter,
  filterOneLeague = false,
}) {
  if (!leagues) return null;

  const handleClick = (league) => {
    const numberOfActiveLeagues = leagues.reduce((acc, val) => {
      return val.active ? acc + 1 : acc;
    }, 0);
    const thisLeagueActive = leagues.reduce((acc, val) => {
      return val.leagueId === league.leagueId && val.active ? acc + 1 : acc;
    }, 0);
    if (filterOneLeague) {
      handleLeagueFilter(
        [...leagues].map((l) => {
          l.active = l.leagueId === league.leagueId;
          return l;
        })
      );
    } else {
      if (numberOfActiveLeagues === 1 && thisLeagueActive) {
        const newLeagues = [...leagues].map((l) => {
          l.active = true;
          return l;
        });
        handleLeagueFilter(newLeagues);
      } else {
        handleLeagueFilter(
          [...leagues].map((l) => {
            if (l.leagueId === league.leagueId) {
              l.active = !l.active;
            }
            return l;
          })
        );
      }
    }
  };
  return (
    <Container>
      {leagues.map((league) => {
        return (
          <FilterItem
            active={league.active}
            onClick={() => handleClick(league)}
            key={league.leagueId}
            colour={league.colour}
          >
            <SpriteIcon item={league} height={20} />
            <Text>{league.label}</Text>
          </FilterItem>
        );
      })}
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  padding: 3px;
  font-size: 16px;
  user-select: none;
  justify-content: flex-start;
  flex-wrap: wrap;
`;

const FilterItem = styled.div`
  display: flex;
  text-align: center;
  align-content: center;
  justify-content: center;
  align-items: center;
  user-select: none;
  border: 1px solid transparent;
  cursor: pointer;
  color: white;
  background-color: ${(props) => props.colour};
  &:hover {
    color: ${(props) =>
      props.active
        ? props.theme.colours.tabHeadedColourActive
        : props.theme.colours.tabHeaderColourHover};
    border: ${(props) =>
      props.active
        ? `1px solid ${props.theme.colours.whiteOpacity60}`
        : `1px solid ${props.theme.colours.whiteOpacity20}`};
  }
  border-radius: 5px;
  opacity: ${(props) => (props.active ? 1 : 0.5)};
  padding: 5px 5px 5px 5px;
  margin-right: 5px;
`;

const Text = styled.div`
  display: none;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  user-select: none;
  @media (${(props) => props.theme.device.laptop}) {
    display: flex;
  }
`;
