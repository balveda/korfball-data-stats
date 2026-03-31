import React from "react";
import styled from "styled-components";

import { NavigateNext } from "@styled-icons/material/NavigateNext";
import CompetitionCard from "./common/CompetitionCard";
import NavigateItem from "./common/NavigateItem";

const CompetitionsExplorer = ({ matches, competitions, teams }) => {
  const [displayIndexes, setDisplayIndexes] = React.useState([
    ...Array(competitions.length).keys(),
  ]);
  const navigateCompetitions = (direction) => {
    function arrayRotate(arr, reverse) {
      if (reverse) arr.unshift(arr.pop());
      else arr.push(arr.shift());
      return arr;
    }
    const newIndexes = [...displayIndexes];
    switch (direction) {
      case "left":
        [...Array(3)].forEach(() => arrayRotate(newIndexes));
        break;
      case "right":
        [...Array(3)].forEach(() => arrayRotate(newIndexes, true));
        break;
      default:
    }
    setDisplayIndexes(newIndexes);
  };
  return (
    <Container>
      {competitions.length > 3 && (
        <NavigateItem onClick={() => navigateCompetitions("left")} left>
          <LeftIcon />
        </NavigateItem>
      )}
      {displayIndexes.slice(0, 3).map((displayIndex) => {
        const competition = competitions[displayIndex];
        const match = matches.find(
          (m) => m.competitionId === competition.competitionId
        );
        return (
          <CompetitionCard
            key={competition.competitionId}
            competition={competition}
            featuredMatch={match}
            teams={teams}
          />
        );
      })}
      {competitions.length > 3 && (
        <NavigateItem onClick={() => navigateCompetitions("right")} right>
          <RightIcon />
        </NavigateItem>
      )}
    </Container>
  );
};

export default CompetitionsExplorer;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: 0 auto;
  padding: 0 5px;
  flex-wrap: wrap;
  flex-grow: 1;
  @media (${(props) => props.theme.device.tablet}) {
    align-items: center;
    justify-content: space-between;
    flex-direction: row;
  }
`;

const RightIcon = styled(NavigateNext)`
  height: 22px;
  margin: auto;
`;

const LeftIcon = styled(RightIcon)`
  transform: rotate(180deg);
`;
