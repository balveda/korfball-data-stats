import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useAuth0 } from "@auth0/auth0-react";

import { KeyboardArrowUp as LessIcon } from "@styled-icons/material/KeyboardArrowUp";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";

import SpriteIcon from "./common/SpriteIcon";
import PanelRow from "./common/PanelRow";
import IconWrapper from "./common/IconWrapper";

import { importWkApiMatch, processTaggedMatchData } from "../api/apiFunctions";
import CaptureOptions from "./CaptureOptions";

const CaptureMatchesList = ({
  matches: propsMatches,
  teams,
  competitions,
  createMatchFromWK,
  goToMatchCapture,
  processCloneMatch,
  handleDeleteMatch,
}) => {
  const [matches, setMatches] = useState(propsMatches);
  const { getAccessTokenSilently } = useAuth0();

  useEffect(() => {
    if (propsMatches.length !== matches.length) {
      setMatches(propsMatches);
    }
  }, [matches.length, propsMatches]);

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

  const handleShowShareOptions = ({ matchId, newShowShareOptions }) => {
    setMatches([
      ...matches.map((m) => {
        if (m.matchId === matchId) {
          m.showShareOptions = newShowShareOptions;
        }
        return m;
      }),
    ]);
  };

  const handleImportApiMatch = async ({
    matchId,
    competitionId,
    seniorInternationalMatch,
  }) => {
    const result = await importWkApiMatch({
      matchId,
      competitionId,
      seniorInternationalMatch,
    });
    if (result) {
      if (result.match) {
        const match = result.match;
        match.active = true;
        setMatches((state) => [
          ...state.map((m) => {
            return m.matchId === match.matchId ? match : m;
          }),
        ]);
      } else {
        console.error(result);
      }
    } else {
      console.error("problem importing matchId:", matchId);
    }
  };

  const handleProcessMatchStats = async ({ matchId }) => {
    const token = await getAccessTokenSilently();
    await processTaggedMatchData({ matchId, token }).then((result) => {
      if (result) {
        const wkMatch = result;
        if (wkMatch) {
          wkMatch.active = true;
          setMatches([
            ...matches.map((m) => {
              return m.matchId === wkMatch.matchId ? wkMatch : m;
            }),
          ]);
        } else {
          console.error("error", result);
        }
      }
    });
  };

  return (
    <Container>
      {matches.map((match, index) => {
        const homeTeam = teams.find((t) => t.teamId === match.homeTeamId);
        const awayTeam = teams.find((t) => t.teamId === match.awayTeamId);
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
              <CaptureOptions
                match={match}
                competition={competitions.find(
                  (c) => c.competitionId === match.competitionId
                )}
                createMatchFromWK={createMatchFromWK}
                goToMatchCapture={goToMatchCapture}
                processCloneMatch={processCloneMatch}
                handleDeleteMatch={handleDeleteMatch}
                handleShowShareOptions={handleShowShareOptions}
                handleImportApiMatch={handleImportApiMatch}
                handleProcessMatchStats={handleProcessMatchStats}
              />
            )}
          </MatchSection>
        );
      })}
    </Container>
  );
};

export default CaptureMatchesList;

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
