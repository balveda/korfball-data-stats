import React, { useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { MicNone as MicIcon } from "@styled-icons/material/MicNone";
import { ExpandMore as ShowMoreIcon } from "@styled-icons/material/ExpandMore";
import { ExpandLess as ShowLessIcon } from "@styled-icons/material/ExpandLess";

import IconWrapper from "../common/IconWrapper";
import SpriteIcon from "../common/SpriteIcon";

import { daysBetweenDateAndToday, createOrdinal } from "utils/formatText";
import { compareDates } from "utils/commentaryHelperFunctions";

const worldChampionshipCompetitionIds = [
  29, 62, 89, 109, 119, 156, 1978, 1984, 1987, 1991, 1995, 1999, 2003,
];

const CompetitionHeader = ({
  competition,
  noLink = false,
  handleExpandCollapseCompetition,
}) => {
  return (
    <CompetitionRow
      colour={competition.expanded ? competition.colour : null}
      textColour={competition.expanded ? competition.textColour : null}
    >
      <SpriteIcon item={competition} height={20} />
      {noLink ? (
        <CompetitionTitle>
          {competition.competitionTitle
            ? competition.competitionTitle
            : competition.title}
        </CompetitionTitle>
      ) : (
        <CompetitionTitleLink to={`/competition/${competition.competitionId}`}>
          {competition.competitionTitle
            ? competition.competitionTitle
            : competition.title}
        </CompetitionTitleLink>
      )}
      {!!competition.teamRanking && (
        <TeamCompetitionResult
          colour={!competition.expanded ? competition.colour : null}
          textColour={!competition.expanded ? competition.textColour : null}
        >
          {`${createOrdinal(competition.teamRanking)}/${
            competition.numberOfTeams
          }`}
        </TeamCompetitionResult>
      )}
      <ShowMoreLessIconWrapper
        size={22}
        right={!competition.teamRanking}
        onClick={() =>
          handleExpandCollapseCompetition({
            expanded: !competition.expanded,
            competitionId: competition.competitionId,
          })
        }
      >
        {competition.expanded ? <ShowLessIcon /> : <ShowMoreIcon />}
      </ShowMoreLessIconWrapper>
    </CompetitionRow>
  );
};

const CommentaryTeamMatches = ({
  matches,
  competitions,
  teams,
  teamId,
  showOnlyWKCData = false,
}) => {
  const [displayCompetitions, setDisplayCompetitions] = useState(competitions);
  const [allExpanded, setAllExpanded] = useState(false);

  const handleExpandCollapseAll = (newExpanded) => {
    setAllExpanded(newExpanded);
    setDisplayCompetitions((previousCompetitions) => [
      ...previousCompetitions.map((competition) => {
        competition.expanded = newExpanded;
        return competition;
      }),
    ]);
  };

  const handleExpandCollapseCompetition = ({ expanded, competitionId }) => {
    setDisplayCompetitions((previousCompetitions) => [
      ...previousCompetitions.map((competition) => {
        if (competition.competitionId === competitionId) {
          competition.expanded = expanded;
        }
        return competition;
      }),
    ]);
  };

  return (
    <Container>
      <HeaderRow>
        <MetaButton
          width={120}
          onClick={() => handleExpandCollapseAll(!allExpanded)}
        >
          <ButtonText>{allExpanded ? "Collapse all" : "Expand all"}</ButtonText>
          {allExpanded ? (
            <ShowLessIcon height={32} />
          ) : (
            <ShowMoreIcon height={32} />
          )}
        </MetaButton>
      </HeaderRow>
      {displayCompetitions
        .filter((c) =>
          showOnlyWKCData
            ? worldChampionshipCompetitionIds.includes(c.competitionId)
            : true
        )
        .map((competition) => {
          return (
            <CompetitionWrapper key={competition.competitionId}>
              <CompetitionHeader
                noLink={competition.competitionId > 1000}
                competition={competition}
                handleExpandCollapseCompetition={
                  handleExpandCollapseCompetition
                }
              />
              {competition.expanded &&
                matches
                  .filter((m) => m.competitionId === competition.competitionId)
                  .sort(compareDates)
                  .map((match, index) => {
                    const firstTeam = teams.find((t) => t.teamId === teamId);
                    const secondTeamId =
                      match.homeTeamId === teamId
                        ? match.awayTeamId
                        : match.homeTeamId;
                    const secondTeam = teams.find(
                      (t) => t.teamId === secondTeamId
                    );
                    const secondTeamName =
                      match.homeTeamId === teamId
                        ? match.awayTeam
                        : match.homeTeam;
                    let firstScore = 0;
                    let secondScore = 0;
                    const homeTeamFirst = match.homeTeamId === teamId;
                    switch (homeTeamFirst) {
                      case false: {
                        firstScore = match.awayScore;
                        secondScore = match.homeScore;
                        break;
                      }
                      default:
                        firstScore = match.homeScore;
                        secondScore = match.awayScore;
                    }
                    const matchDayDifference =
                      daysBetweenDateAndToday(match.date) + 4;
                    let resultText = "";
                    if (match.finished) {
                      resultText =
                        firstScore > secondScore
                          ? "Won"
                          : firstScore < secondScore
                          ? "Lost"
                          : "Drawn";
                    } else {
                      if (match.start) {
                        resultText = "In progress";
                      } else {
                        if (matchDayDifference < 0) {
                          if (matchDayDifference === -1) {
                            resultText = "Tomorrow";
                          } else {
                            resultText = `+ ${Math.abs(
                              matchDayDifference
                            )} days`;
                          }
                        } else {
                          resultText = "";
                        }
                      }
                    }

                    return (
                      <MatchRow
                        height={35}
                        accent={index % 2 === 0}
                        key={match.matchId}
                        href={`/commentary-match/${match.matchId}`}
                        target="_blank"
                      >
                        <LeftSide>
                          <SpriteIcon item={firstTeam} height={16} />
                          <TeamNameDiv left>{firstTeam.teamName}</TeamNameDiv>
                        </LeftSide>
                        <MiddleDiv>
                          <ScoreDiv>{firstScore}</ScoreDiv>
                          <CenterScoreDiv>
                            <ScoreDiv>-</ScoreDiv>
                          </CenterScoreDiv>
                          <ScoreDiv>{secondScore}</ScoreDiv>
                        </MiddleDiv>
                        <RightSide>
                          <TeamNameDiv>
                            {secondTeam ? secondTeam.teamName : secondTeamName}
                          </TeamNameDiv>
                          {secondTeam && (
                            <SpriteIcon item={secondTeam} height={16} />
                          )}
                        </RightSide>
                        <ResultDiv>{resultText}</ResultDiv>
                        <MetaButtonExternalLink
                          href={`/commentary-match/${match.matchId}`}
                          target="_blank"
                        >
                          <IconWrapper active={true} size={20} colour="white">
                            <MicIcon />
                          </IconWrapper>
                        </MetaButtonExternalLink>
                        <MetaButtonExternalLink
                          href={`${match.dataURL}`}
                          target="_blank"
                        >
                          <SpriteIcon iconName="IKFLogo" height={20} />
                        </MetaButtonExternalLink>
                      </MatchRow>
                    );
                  })}
            </CompetitionWrapper>
          );
        })}
    </Container>
  );
};

export default CommentaryTeamMatches;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 3px;
  padding: 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
  margin: 0 auto;
`;

const CompetitionWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const TeamCompetitionResult = styled.div`
  display: flex;
  padding: 3px 6px;
  margin-left: auto;
  border-radius: 4px;
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
`;

const HeaderRow = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: flex-end;
  padding: 5px;
`;

const MatchRow = styled.div`
  display: flex;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  text-decoration: none;
  width: 100%;
  padding: 5px 5px;
  align-items: center;
  min-height: 60px;
`;

const LeftSide = styled.div`
  display: flex;
  align-items: center;
  width: 40%;
`;

const RightSide = styled.div`
  display: flex;
  align-items: center;
  width: 40%;
`;

const TeamNameDiv = styled.div`
  display: flex;
  justify-content: ${(props) => (props.left ? "flex-start" : "flex-end")};
  margin-left: ${(props) => (props.left ? "5px" : "auto")};
  padding: 5px;
`;

const MiddleDiv = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 10%;
`;

const ScoreDiv = styled.div`
  display: flex;
  margin: 5px;
`;

const CenterScoreDiv = styled.div`
  display: flex;
  flex: 1;
  justify-content: center;
`;

const ResultDiv = styled.div`
  display: flex;
  margin-left: auto;
  padding: 4px;
  align-content: right;
  display: none;
  font-size: ${(props) => props.theme.commentary.fontSizes.text10}px;
  text-transform: uppercase;
  @media (${(props) => props.theme.device.mobileL}) {
    display: flex;
    width: 100px;
    padding: 5px 5px 5px 10px;
  }
`;

const MetaButtonExternalLink = styled.a`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
  text-decoration: none;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.buttonBackground};
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
  padding-left: 3px;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.buttonBorderActive};
    opacity: ${(props) => (props.active ? 1 : 0.8)};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
  padding: 0 3px;
  opacity: ${(props) => (props.active ? 1 : 0.7)};
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  border: ${(props) =>
    props.active
      ? `1px solid ${props.theme.commentary.colours.buttonBorderActive}`
      : `1px solid ${props.theme.commentary.colours.buttonBorderInactive}`};
  user-select: none;
  width: ${(props) => (props.width ? `${props.width}px` : null)};
  text-wrap: nowrap;
  justify-content: center;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin: 2px;
  text-decoration: none;
  width: ${(props) => (props.width ? props.width : null)};
`;

const CompetitionRow = styled.div`
  display: flex;
  flex-direction: row;

  width: 100%;
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
  align-items: center;
  height: 40px;
  padding-left: 5px;
`;

const CompetitionTitleLink = styled(Link)`
  display: flex;
  color: white;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  text-decoration: none;
  white-space: nowrap;
  &:hover,
  &:active {
    text-decoration: underline;
    outline: none;
  }
  margin-left: 5px;
`;

const CompetitionTitle = styled.div`
  display: flex;
  color: white;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  white-space: nowrap;
  margin-left: 5px;
`;

const ShowMoreLessIconWrapper = styled(IconWrapper)`
  margin: ${(props) => (props.right ? "0 10px 0 auto" : "0 10px")};
`;
