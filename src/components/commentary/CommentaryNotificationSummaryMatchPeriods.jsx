import React from "react";
import styled from "styled-components";

import SpriteIcon from "../common/SpriteIcon";

const CommentaryNotificationSummaryMatchPeriods = ({
  teams,
  actions,
  match,
  matchPeriods,
}) => {
  const periodObjects = matchPeriods.map((matchPeriodObject, index) => {
    const homeTeamGoals = actions.reduce(
      (acc, val) =>
        val.matchPeriod === matchPeriodObject.matchPeriodId &&
        val.type === "score" &&
        val.teamId === match.homeTeamId
          ? acc + 1
          : acc,
      0
    );
    const awayTeamGoals = actions.reduce(
      (acc, val) =>
        val.matchPeriod === matchPeriodObject.matchPeriodId &&
        val.type === "score" &&
        val.teamId === match.awayTeamId
          ? acc + 1
          : acc,
      0
    );
    const drawn = homeTeamGoals === awayTeamGoals;
    const leadingTeam = !drawn
      ? homeTeamGoals > awayTeamGoals
        ? teams.find((t) => t.teamId === match.homeTeamId)
        : teams.find((t) => t.teamId === match.awayTeamId)
      : null;
    const leadingTeamGoals = leadingTeam
      ? leadingTeam.teamId === match.homeTeamId
        ? homeTeamGoals
        : awayTeamGoals
      : null;
    const leadingTeamGoalsAgainst = leadingTeam
      ? leadingTeam.teamId !== match.homeTeamId
        ? homeTeamGoals
        : awayTeamGoals
      : null;
    return {
      matchPeriod: matchPeriodObject.matchPeriodId,
      leadingTeam,
      leadingTeamGoals,
      leadingTeamGoalsAgainst,
      homeTeamGoals,
      awayTeamGoals,
      shortLabel: matchPeriodObject.shortLabel,
      isPeriodComplete:
        index < matchPeriods.length - 1
          ? true
          : match.finished === 1
          ? true
          : false,
    };
  });

  return (
    <Container>
      {periodObjects.map((periodObject) => {
        return (
          <Row key={periodObject.matchPeriod}>
            {!periodObject.leadingTeam && (
              <StatWrapper>{`Period was drawn ${periodObject.homeTeamGoals}-${periodObject.awayTeamGoals}`}</StatWrapper>
            )}
            {periodObject.leadingTeam && (
              <Row>
                <StatWrapper>{periodObject.shortLabel}</StatWrapper>
                <SpriteIcon item={periodObject.leadingTeam} height={22} />
                <TeamWrapper>{periodObject.leadingTeam.teamName}</TeamWrapper>
                <StatWrapper>{`${
                  periodObject.isPeriodComplete ? "won" : "are winning"
                } ${periodObject.homeTeamGoals}-${
                  periodObject.awayTeamGoals
                }`}</StatWrapper>
              </Row>
            )}
          </Row>
        );
      })}
    </Container>
  );
};

export default CommentaryNotificationSummaryMatchPeriods;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 5px 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text5}px;
  @media (${(props) => props.theme.device.tablet}) {
    font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  }
`;

const Row = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  padding: 5px 0;
  &:nth-child(even) {
    background-color: ${(props) =>
      props.theme.colours.panelRowBackgroundAccent};
  }
`;

const TeamWrapper = styled.div`
  display: flex;
  align-items: center;
  padding-left: 5px;
  padding-right: 5px;
`;

const StatWrapper = styled.div`
  display: flex;
  padding-right: 5px;
`;
