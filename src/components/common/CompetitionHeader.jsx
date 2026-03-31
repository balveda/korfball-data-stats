import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import SpriteIcon from "./SpriteIcon";

const CompetitionHeader = ({ competition, noLink = false }) => {
  return (
    <CompetitionRow
      colour={competition.colour}
      textColour={competition.textColour}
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
    </CompetitionRow>
  );
};

export default CompetitionHeader;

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
