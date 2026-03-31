import React from "react";
import styled from "styled-components";

import { formatPlayerPitchTime } from "../../utils/formatText";

const CommentaryBiggestLead = ({ teams, actions, dashboardElement, match }) => {
  const { biggestLead, teamId, matchTime, homeScore, awayScore } =
    dashboardElement.functions.getBiggestLeadData({
      actions,
      match,
    });
  const teamName = teams.reduce((acc, val) => {
    return val.teamId === teamId ? val.teamName : acc;
  }, 0);
  return (
    <Container>
      <Row>
        <TextDiv>{`Biggest lead of match: ${biggestLead} by ${teamName} when score was ${homeScore}-${awayScore} at time ${formatPlayerPitchTime(
          matchTime
        )}`}</TextDiv>
      </Row>
    </Container>
  );
};

export default CommentaryBiggestLead;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const Row = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 5px;
  align-items: center;
`;

const TextDiv = styled.div`
  display: flex;
  align-items: center;
  margin-left: 5px;
  margin-right: 5px;
`;
