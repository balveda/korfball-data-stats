import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useSearchParams } from "react-router-dom";

import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";

import IconWrapper from "./common/IconWrapper";
import SpriteIcon from "./common/SpriteIcon";
import { sumObjectsByKey } from "./../utils/helperFunctions";

const percentage0 = (d) => (!isNaN(d) ? `${parseInt(d * 100, 10)}%` : "-");

const DivisionsList = ({ teams, divisions, players }) => {
  const [searchParams] = useSearchParams();
  const [numberOfDivisionsToShow, setNumberOfDivisionsToShow] = useState(5);
  const handleShowMoreDivisions = () => {
    setNumberOfDivisionsToShow(numberOfDivisionsToShow + 10);
  };
  useEffect(() => {
    if (searchParams.get("showAll")) {
      setNumberOfDivisionsToShow(9999999);
    }
  }, [searchParams]);

  return (
    <Container>
      {divisions
        .sort((a, b) => b.matchesStats.length - a.matchesStats.length)
        .slice(0, numberOfDivisionsToShow)
        .map((division) => {
          const divisionPlayers = division.wkPlayerIds
            .map((wkPlayerId) => {
              const player = players.find((p) => p.wkPlayerId === wkPlayerId);
              return player;
            })
            .sort((a, b) =>
              a.playerGender > b.playerGender
                ? 1
                : b.playerGender > a.playerGender
                ? -1
                : 0
            );

          const team = teams.find(
            (t) => t.teamId === divisionPlayers[0].wkTeamId
          );
          const combinedStats = sumObjectsByKey(...division.matchesStats);
          Object.assign(division, combinedStats);

          return (
            <Table key={division.divisionId}>
              <DivisionHeader>
                <DivisionStat>{`Matches: ${division.matchesStats.length}`}</DivisionStat>
                <DivisionStat>{`Goals: ${division.goalsScored}`}</DivisionStat>
                {/* <DivisionStat data-test-id="division-shots">{`Shots: ${division.shotsTaken}`}</DivisionStat> */}
                {/* <DivisionStat>{`Attacks: ${division.numberOfAttacks}`}</DivisionStat> */}
                <DivisionStat>{`Attack success: ${percentage0(
                  division.goalsScored / division.numberOfAttacks
                )}`}</DivisionStat>
                <DivisionStat>{`Defence success: ${percentage0(
                  1 - division.goalsConceded / division.numberOfDefences
                )}`}</DivisionStat>
              </DivisionHeader>
              <TeamRow>
                <Player>
                  <SpriteIcon item={team} width={20} height={20} />
                  <PlayerName> {divisionPlayers[0].playerName}</PlayerName>
                </Player>
                <Player>
                  <SpriteIcon item={team} height={20} />
                  <PlayerName> {divisionPlayers[2].playerName}</PlayerName>
                </Player>
              </TeamRow>
              <TeamRow>
                <Player>
                  <SpriteIcon item={team} height={20} />
                  <PlayerName>{divisionPlayers[1].playerName}</PlayerName>
                </Player>
                <Player>
                  <SpriteIcon item={team} height={20} />
                  <PlayerName>{divisionPlayers[3].playerName}</PlayerName>
                </Player>
              </TeamRow>
            </Table>
          );
        })}
      {numberOfDivisionsToShow < divisions.length && (
        <TeamRow>
          <ShowMoreWrapper onClick={() => handleShowMoreDivisions()}>
            <ShowMoreText>show more</ShowMoreText>
            <IconWrapper size={22}>
              <MoreIcon />
            </IconWrapper>
          </ShowMoreWrapper>
        </TeamRow>
      )}
    </Container>
  );
};

export default DivisionsList;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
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

const Player = styled.div`
  display: flex;
  width: 50%;
  align-items: center;
`;

const PlayerName = styled.div`
  display: flex;
  margin-left: 5px;
`;

const DivisionStat = styled.div`
  display: flex;
  margin-right: 5px;
`;

const Table = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto 5px auto;
  width: 100%;
`;

const DivisionHeader = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  color: white;
  background-color: ${(props) => props.theme.colours.navbarBackground};
  padding: 5px;
  border-radius: 0;
`;

const TeamRow = styled.div`
  display: flex;
  align-items: center;
  background-color: ${(props) =>
    props.stripe
      ? props.theme.colours.rowBackgroundStripe
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 5px;
  min-height: 40px;
`;
