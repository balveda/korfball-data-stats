import React from "react";
import styled from "styled-components";
import { KeyboardArrowUp as LessIcon } from "@styled-icons/material/KeyboardArrowUp";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";
import IconWrapper from "../common/IconWrapper";
import CommentaryMaleFemaleGoals from "./CommentaryMaleFemaleGoals";
import CommentaryBiggestLead from "./CommentaryBiggestLead";

import CommentarySubsReport from "./CommentarySubsReport";
import MatchLeadingScore from "charts/MatchLeadingScore";
import CommentaryDashboardDivisions from "./CommentaryDashbordDivisions";
import CommentaryReferees from "./CommentaryReferees";
import ScoreChart from "charts/ScoreChart";

const CommentaryDashboardElements = ({
  match,
  teams,
  dashboardElement,
  handleClickDashboardElement,
  actions,
  players,
  handleShowPlayer,
  wkData,
  commentaryData,
  matchPeriods,
}) => {
  const { title, elementId, visible } = dashboardElement;
  let titleText = title;

  const showTitle = !!titleText;
  const lastAction = actions.length ? actions[actions.length - 1] : null;

  return (
    <Container>
      {showTitle && (
        <Title>
          {titleText}
          <MoreLessIconWrapper
            size={34}
            onClick={() => handleClickDashboardElement(elementId, !visible)}
          >
            {visible ? <LessIcon /> : <MoreIcon />}
          </MoreLessIconWrapper>
        </Title>
      )}
      <InnerContainer>
        {elementId === "referees" && <CommentaryReferees match={match} />}
        {visible && elementId === "biggestLeadOfMatch" && (
          <CommentaryBiggestLead
            teams={teams}
            dashboardElement={dashboardElement}
            actions={actions}
            match={match}
          />
        )}
        {visible && elementId === "percentageMaleGoals" && (
          <CommentaryMaleFemaleGoals
            teams={teams}
            dashboardElement={dashboardElement}
            players={players}
            actions={actions}
          />
        )}
        {visible && elementId === "divisionsSection" && (
          <CommentaryDashboardDivisions
            teams={teams}
            dashboardElement={dashboardElement}
            players={players}
            actions={actions}
            match={match}
            handleShowPlayer={handleShowPlayer}
            wkData={wkData}
          />
        )}
        {visible && elementId === "subsSection" && (
          <CommentarySubsReport
            teams={teams}
            dashboardElement={dashboardElement}
            players={players}
            actions={actions}
            handleShowPlayer={handleShowPlayer}
          />
        )}
        {visible && elementId === "leadingTeamChart" && (
          <ChartsWrapper>
            <MatchLeadingScore
              teams={teams}
              actions={actions}
              lastAction={lastAction}
              match={match}
              commentaryData={commentaryData}
              matchPeriods={matchPeriods}
            />
          </ChartsWrapper>
        )}
        {visible && elementId === "scoreChart" && (
          <ChartsWrapper>
            <ScoreChart
              match={match}
              teams={teams}
              actions={actions}
              lastAction={lastAction}
            />
          </ChartsWrapper>
        )}
      </InnerContainer>
    </Container>
  );
};
export default CommentaryDashboardElements;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-top: 10px;
  background-color: ${(props) => props.theme.colours.buttonBackground};
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  @media (${(props) => props.theme.device.tablet}) {
    font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  }
`;

const InnerContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
`;

const MoreLessIconWrapper = styled(IconWrapper)`
  position: absolute;
  top: 8px;
  right: 4px;
`;

const Title = styled.div`
  display: flex;
  width: 100%;
  min-height: 50px;
  position: relative;
  align-items: center;
  background-color: ${(props) => props.theme.colours.blackOpacity80};
`;

const ChartsWrapper = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  width: 100%;
  height: 100%;
  padding-right: 5px;
`;
