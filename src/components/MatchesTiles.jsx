import React from "react";
import styled from "styled-components";

import { LazyLoadComponent } from "react-lazy-load-image-component";

import MatchCard from "./common/MatchCard";

const MatchesTiles = ({
  matches,
  competitions,
  teams,
  showCompetition = true,
  hideLastMatchWhenSmall = false,
}) => {
  return (
    <Container hideLastMatchWhenSmall={hideLastMatchWhenSmall}>
      {matches.map((match) => {
        const competition = competitions.find(
          (c) => c.competitionId === match.competitionId
        );
        return (
          <LazyLoadComponent key={match.matchId}>
            <CardItem>
              <MatchCard
                competition={competition}
                match={match}
                teams={teams}
                showCompetition={showCompetition}
              />
            </CardItem>
          </LazyLoadComponent>
        );
      })}
    </Container>
  );
};

export default MatchesTiles;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
  margin: 0 auto;
  > :last-child {
    display: none;
  }

  @media (min-width: 870px) {
    > :last-child {
      display: flex;
    }
  }
`;

const CardItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  border-radius: 5px;
  margin-bottom: 10px;
  position: relative;
  min-width: 280px;
  max-width: 100%;
  width: 100%;
  flex: 1;
  @media (${(props) => props.theme.device.laptop}) {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    margin: 5px;
    max-width: 33%;
  }
  z-index: 10;
  cursor: pointer;
`;
