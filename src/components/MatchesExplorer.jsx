import React, { useState, useEffect } from "react";
import styled from "styled-components";

import { NavigateNext } from "@styled-icons/material/NavigateNext";

import MatchCard from "./common/MatchCard";
import NavigateItem from "./common/NavigateItem";

const MatchesExplorer = ({ matches, competitions, teams }) => {
  const [displayIndexes, setDisplayIndexes] = useState();
  useEffect(() => {
    if (matches && !displayIndexes) {
      setDisplayIndexes([...Array(matches.length).keys()]);
    }
  }, [displayIndexes, matches]);

  const navigateMatches = (direction) => {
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
      {displayIndexes && (
        <NavigationElement>
          <NavigateItem onClick={() => navigateMatches("left")} left>
            <LeftIcon />
          </NavigateItem>{" "}
        </NavigationElement>
      )}
      {displayIndexes &&
        displayIndexes.slice(0, 3).map((matchIndex) => {
          const match = matches[matchIndex];
          const competition = competitions.find(
            (c) => c.competitionId === match.competitionId
          );
          return (
            <CardWrapper key={match.matchId}>
              <MatchCard
                competition={competition}
                match={match}
                teams={teams}
                key={match.matchId}
              />
            </CardWrapper>
          );
        })}
      {displayIndexes && (
        <NavigationElement>
          <NavigateItem onClick={() => navigateMatches("right")} right>
            <RightIcon />
          </NavigateItem>
        </NavigationElement>
      )}
    </Container>
  );
};

export default MatchesExplorer;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  margin: 0 auto;
  flex-wrap: wrap;
  padding: 5px;
  @media (${(props) => props.theme.device.laptop}) {
    align-items: center;
    justify-content: space-between;
    flex-direction: row;
  }
`;

const CardWrapper = styled.div`
  display: flex;
  height: 100%;
  width: 100%;
  @media (${(props) => props.theme.device.laptop}) {
    width: 29%;
  }
  margin: 0 auto;
`;

const RightIcon = styled(NavigateNext)`
  height: 40px;
  width: 24px;
`;

const LeftIcon = styled(RightIcon)`
  transform: rotate(180deg);
`;

const NavigationElement = styled.div`
  display: none;
  @media (${(props) => props.theme.device.laptop}) {
    display: flex;
  }
`;
