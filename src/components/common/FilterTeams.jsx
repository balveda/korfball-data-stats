import React from "react";
import styled from "styled-components";

import { FilterList as FilterIcon } from "@styled-icons/material/FilterList";

import IconWrapper from "./IconWrapper";
import SpriteIcon from "./SpriteIcon";

export default function FilterTeams({
  teams,
  filterTeamId,
  setFilterTeamId,
  setDivIds,
  showShortName = false,
}) {
  return (
    <Container>
      <IconWrapper size={22}>
        <FilterIcon />
      </IconWrapper>
      {teams.map((team, index) => {
        return (
          <TeamFilterWrapper
            id={
              setDivIds
                ? `filter${index === 0 ? "HomeTeam" : "AwayTeam"}`
                : null
            }
            active={!filterTeamId || filterTeamId === team.teamId}
            onClick={() =>
              setFilterTeamId(
                filterTeamId && filterTeamId === team.teamId
                  ? null
                  : team.teamId
              )
            }
            key={team.teamName}
          >
            <SpriteIcon item={team} height={18} />
            <Text>{showShortName ? team.teamNameShort : team.teamName}</Text>
          </TeamFilterWrapper>
        );
      })}
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  font-size: 16px;
  user-select: none;
  justify-content: center;
`;

const TeamFilterWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border: 1px solid transparent;
  opacity: ${(props) => (props.active ? 1 : 0.2)};
  cursor: pointer;
  border-radius: 3px;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity35};
  }
  margin-right: 5px;
  padding-left: 5px;
`;

const Text = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  user-select: none;
`;
