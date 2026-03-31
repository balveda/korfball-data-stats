import React from "react";
import styled from "styled-components";

import { daysBetweenDateAndToday } from "utils/formatText";

const UpcomingCompetitionText = ({ competition }) => {
  const daysFromStart =
    competition.competitionId === 157
      ? daysBetweenDateAndToday("2023-11-24 00:00:00")
      : daysBetweenDateAndToday(competition.startDate);
  const daysFromEnd =
    competition.competitionId === 157
      ? daysBetweenDateAndToday("2023-11-28 00:00:00")
      : daysBetweenDateAndToday(competition.endDate);
  const text =
    daysFromStart < 0
      ? `Starting in ${Math.abs(daysFromStart)} day${
          daysFromStart === -1 ? "" : "s"
        }`
      : daysFromEnd <= 0
      ? ""
      : "Completed";

  return (
    <Container>
      <Text colour={competition.colour} textColour={competition.textColour}>
        {text}
      </Text>
    </Container>
  );
};

export default UpcomingCompetitionText;

const Container = styled.div`
  display: flex;
  align-items: center;
  padding: 0 5px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const Text = styled.div`
  display: none;
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
  text-wrap: nowrap;
  text-decoration: none;
  &:hover {
    text-decoration: none;
  }
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;
