import React, { useState, useEffect } from "react";
import styled from "styled-components";

import { KeyboardArrowUp as LessIcon } from "@styled-icons/material/KeyboardArrowUp";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";

import SpriteIcon from "../../components/common/SpriteIcon";
import PanelRow from "../../components/common/PanelRow";
import IconWrapper from "../../components/common/IconWrapper";

import LiveCaptureMatchOptions from "./LiveCaptureMatchOptions";

const LiveCaptureMatchesList = ({ localData }) => {
  const [matches, setMatches] = useState();

  useEffect(() => {
    if (
      localData.matches.length &&
      (!matches || localData.matches.length !== matches.length)
    ) {
      setMatches(localData.matches);
    }
  }, [localData.matches, matches]);

  const handleShowMoreLess = (matchId, open) => {
    setMatches([
      ...matches.map((m) => {
        if (m.matchId === matchId) {
          m.active = open;
        }
        return m;
      }),
    ]);
  };

  const handleDeleteMatch = () => {};

  const processCloneMatch = () => {};

  return (
    <Container>
      {matches &&
        matches.map((match, index) => {
          const homeTeam = match.teams.find(
            (t) => t.teamId === match.homeTeamId
          );
          const awayTeam = match.teams.find(
            (t) => t.teamId === match.awayTeamId
          );
          return (
            <MatchSection key={match.matchId} active={match.active}>
              <HoverRow
                height={35}
                accent={index % 2 === 0}
                onClick={() => handleShowMoreLess(match.matchId, !match.active)}
              >
                <LeftSide>
                  <SpriteIcon item={homeTeam} height={18} />
                  <TeamName left>{homeTeam.teamName}</TeamName>
                  <ScoreDiv>{match.homeScore}</ScoreDiv>
                </LeftSide>
                <RightSide>
                  <ScoreDiv left>{match.awayScore}</ScoreDiv>
                  <TeamName>{awayTeam.teamName}</TeamName>
                  <SpriteIcon item={awayTeam} height={22} />
                </RightSide>
                <IconWrapper active={true} size={30}>
                  {match.active ? <LessIcon /> : <MoreIcon />}
                </IconWrapper>
              </HoverRow>
              {match.active && (
                <LiveCaptureMatchOptions
                  match={match}
                  processCloneMatch={processCloneMatch}
                  handleDeleteMatch={handleDeleteMatch}
                />
              )}
            </MatchSection>
          );
        })}
    </Container>
  );
};

export default LiveCaptureMatchesList;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const HoverRow = styled(PanelRow)`
  cursor: pointer;
`;

const MatchSection = styled.div`
  display: flex;
  flex-direction: column;
  border: ${(props) =>
    props.active
      ? `1px solid ${props.theme.colours.whiteOpacity20}`
      : "1px solid transparent"};
`;

const LeftSide = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
`;

const RightSide = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  margin-right: 5px;
`;

const TeamName = styled.div`
  display: flex;
  width: 100%;
  justify-content: ${(props) => (props.left ? "left" : "right")};
  margin-right: ${(props) => (props.left ? "" : "5px")};
  padding-left: 5px;
  margin-left: 5px;
`;

const ScoreDiv = styled.div`
  width: 10px;
  text-align: ${(props) => (props.left ? "left" : "right")};
  margin: 5px;
`;
