import React, { useState } from "react";
import styled from "styled-components";

import { KeyboardArrowUp as LessIcon } from "@styled-icons/material/KeyboardArrowUp";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";

import SpriteIcon from "components/common/SpriteIcon";
import WkMatchesList from "../WkMatchesList";

const CommentaryFactoidsList = ({ commentaryData, factoids, wkData }) => {
  const { showTeamLogos, showTeamColours } = commentaryData;

  const [openFactoidIds, setOpenFactoidIds] = useState([]);

  const handleFactoidClick = ({ factoidId, newState }) => {
    if (newState) {
      setOpenFactoidIds((previousFactoidIds) => [
        ...previousFactoidIds,
        factoidId,
      ]);
    } else {
      setOpenFactoidIds((previousFactoidIds) => [
        ...previousFactoidIds.filter(
          (factoid, index) => `${factoid.factoidId}-${index}` === factoidId
        ),
      ]);
    }
  };

  return (
    <Container>
      {factoids
        .filter((f) => f.factoidType !== "score")
        .map((factoid, index) => {
          const newFactoidId = `${factoid.factoidId}-${index}`;
          const showCenteredText = !factoid.player && !factoid.team;
          const showMoreLess = factoid.match;
          const competition = factoid.match
            ? wkData.competitions.find(
                (c) => c.competitionId === factoid.match.competitionId
              )
            : null;
          return (
            <FactoidWrapper key={newFactoidId}>
              <FactoidRow
                bottomBorder={openFactoidIds.includes(newFactoidId)}
                onClick={() =>
                  handleFactoidClick({
                    factoidId: newFactoidId,
                    newState: !openFactoidIds.includes(newFactoidId),
                  })
                }
              >
                {!showCenteredText && (
                  <FactoidRowLeftSide>
                    {factoid.playerType === "subIn" && <SubLabel>⇒</SubLabel>}
                    {factoid.playerType === "subOut" && <SubLabel>⇐</SubLabel>}

                    {factoid.player && (
                      <PlayerWrapper>
                        <ShirtNumber
                          backgroundColour={
                            showTeamColours
                              ? factoid.teams.find(
                                  (t) => t.teamId === factoid.player.teamId
                                ).colour
                              : null
                          }
                          textColour={
                            showTeamColours
                              ? factoid.teams.find(
                                  (t) => t.teamId === factoid.player.teamId
                                ).textColour
                              : null
                          }
                        >
                          {factoid.player.shirtInteger}
                        </ShirtNumber>

                        <PlayerName>{factoid.player.playerName}</PlayerName>
                      </PlayerWrapper>
                    )}

                    {factoid.team && (
                      <TeamWrapper>
                        {showTeamLogos && (
                          <SpriteIcon item={factoid.team} height={18} />
                        )}
                        <TeamName>{factoid.team.teamName}</TeamName>
                      </TeamWrapper>
                    )}
                  </FactoidRowLeftSide>
                )}
                {!showCenteredText && (
                  <FactoidRowRightSide>
                    <FactoidText>{`${factoid.label ? `${factoid.label} ` : ""}${
                      factoid.text
                    }`}</FactoidText>
                  </FactoidRowRightSide>
                )}
                {showCenteredText && (
                  <FactoidText>
                    {`${factoid.label ? `${factoid.label} ` : ""}${
                      factoid.text ? factoid.text : ""
                    }`}
                  </FactoidText>
                )}
                {showMoreLess && (
                  <MoreLessIconWrapper size={34}>
                    {openFactoidIds.includes(newFactoidId) ? (
                      <LessIcon />
                    ) : (
                      <MoreIcon />
                    )}
                  </MoreLessIconWrapper>
                )}
              </FactoidRow>
              {competition &&
                factoid.match &&
                openFactoidIds.includes(newFactoidId) && (
                  <MatchesWrapper>
                    <CompetitionWrapper competition={competition} noLink={true}>
                      <SpriteIcon item={competition} height={16} />
                      <CompetitionName>{competition.title}</CompetitionName>
                    </CompetitionWrapper>
                    <WkMatchesList
                      wkMatches={[factoid.match]}
                      teams={wkData.teams}
                      showMatchLinks={false}
                      accentIndex={1}
                    />
                  </MatchesWrapper>
                )}
            </FactoidWrapper>
          );
        })}
    </Container>
  );
};

export default CommentaryFactoidsList;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  position: relative;
  width: 100%;
  z-index: 300;
  flex-grow: 1;
  padding-bottom: 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  @media (${(props) => props.theme.device.tablet}) {
    font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
  }
`;

const FactoidWrapper = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
  &:nth-child(even) {
    background-color: ${(props) =>
      props.theme.colours.panelRowBackgroundAccent};
  }
`;

const MoreLessIconWrapper = styled.svg`
  display: none;
  color: ${(props) => props.textColour};
  fill: ${(props) => props.colour};
  cursor: ${(props) =>
    props.notClickable ? "default" : props.grabbable ? "grab" : "pointer"};
  height: ${(props) => (props.size ? `${props.size}px` : "14px")};
  width: ${(props) => (props.size ? `${props.size}px` : "14px")};
  margin: 2px;
  margin-left: ${(props) => (props.right ? "auto" : "")};
  padding: 2px;
  opacity: 0.8;
  &:hover {
    opacity: 1;
  }
  position: absolute;
  top: 0;
  right: 4px;
  ${FactoidWrapper}:hover & {
    display: flex;
  }
`;

const PlayerName = styled.span`
  display: inline-block;
  padding: 0 5px;
  overflow: hidden;
  text-wrap: nowrap;
  text-overflow: ellipsis;
  width: 100%;
  white-space: nowrap;
`;

const CompetitionWrapper = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  padding-left: 15px;
  background-color: ${(props) => props.theme.colours.panelRowBackgroundAccent};
`;

const CompetitionName = styled.span`
  display: inline-block;
  padding: 0 5px;
  overflow: hidden;
  text-wrap: nowrap;
  text-overflow: ellipsis;
  width: 100%;
  white-space: nowrap;
  padding-top: 2px;
`;

const ShirtNumber = styled.div`
  display: flex;
  justify-content: center;
  margin: 0 5px;
  width: 24px;
  justify-content: center;
  background-color: ${(props) => props.backgroundColour};
  color: ${(props) => props.textColour};
  padding: 0 3px;
  border-radius: 3px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const FactoidRow = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: flex-start;
  padding: 2px;
  cursor: pointer;
  position: relative;
  border-bottom: ${(props) =>
    props.bottomBorder
      ? `1px solid ${props.theme.colours.whiteOpacity40}`
      : null};
`;

const MatchesWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  background-color: ${(props) => props.theme.colours.buttonBackground};
`;

const SubLabel = styled.div`
  display: flex;
  padding: 5px;
`;

const FactoidRowLeftSide = styled.div`
  display: flex;
  align-items: center;
`;

const FactoidRowRightSide = styled.div`
  display: flex;
  align-items: center;
`;

const PlayerWrapper = styled.div`
  display: flex;
  width: 100%;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
`;

const TeamWrapper = styled.div`
  display: flex;
  align-items: center;
  padding-left: 5px;
  margin-right: auto;
`;

const FactoidText = styled.div`
  display: flex;
  padding: 7px 5px;
  width: 100%;
  line-height: 1.2;
`;

const TeamName = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  margin: 2px 5px;
  white-space: nowrap;
`;
