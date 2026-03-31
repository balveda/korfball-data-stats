import React from "react";
import styled from "styled-components";

import PanelRow from "./common/PanelRow";
import CustomIcon from "./common/CustomIcon";

import { formatShortDate } from "../utils/formatText";

const CompetitionDetails = ({ competition }) => {
  const { startDate, endDate, competitionSummary, leagueId } = competition;
  const { numberOfMatches, numberOfPlayers, totalGoals } = competitionSummary;
  const centered = true;
  return (
    <Container>
      {leagueId === "wk" && (
        <DatesRow centered={centered}>
          <StatWrapper>
            <Label>Start:</Label>
            <Value>{formatShortDate(startDate)}</Value>
          </StatWrapper>
          <StatWrapper>
            <Label>End:</Label>
            <Value>{formatShortDate(endDate)}</Value>
          </StatWrapper>
        </DatesRow>
      )}
      <StatsRow>
        <StatWrapper>
          <CustomIcon size={18} iconType={"actionsIcon"} />
          <Label>Matches:</Label>
          <Value>{numberOfMatches}</Value>
        </StatWrapper>
        <StatWrapper>
          <CustomIcon size={18} iconType={"playersIcon"} />
          <Label>Players:</Label>
          <Value>{numberOfPlayers}</Value>
        </StatWrapper>
        <StatWrapper>
          <CustomIcon size={18} iconType={"ball"} />
          <Label>Goals:</Label>
          <Value>{totalGoals}</Value>
        </StatWrapper>
      </StatsRow>
    </Container>
  );
};

export default CompetitionDetails;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  padding: 5px;
  border-bottom: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  border-left: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  border-right: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
`;

const Row = styled(PanelRow)`
  display: flex;
  justify-content: ${(props) => (props.centered ? "center" : "flex-start")};
`;

const StatsRow = styled(PanelRow)`
  display: flex;
  font-size: 14px;
  justify-content: space-between;
`;

const DatesRow = styled(Row)`
  display: flex;
  font-size: 12px;
  padding: 0 5px;
  text-transform: uppercase;
  justify-content: space-between;
  oopacity: 0.9;
`;

const StatWrapper = styled.div`
  display: flex;
  align-items: center;
`;

const Label = styled.div`
  padding: 5px 2px;
  display: flex;
`;

const Value = styled.div`
  display: flex;
  padding: 5px 2px;
`;
