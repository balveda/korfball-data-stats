import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import Switch from "react-switch";

import SpriteIcon from "./common/SpriteIcon";

const PlaylistCompetitionHeader = ({
  competition,
  40: height,
  handleToggleCompetition,
}) => {
  return (
    <CompetitionRow
      colour={competition.colour}
      textColour={competition.textColour}
      height={height}
    >
      <SpriteIcon item={competition} height={24} />
      <CompetitionTitle to={`/competition/${competition.competitionId}`}>
        {competition.competitionTitle
          ? competition.competitionTitle
          : competition.title}
      </CompetitionTitle>
      <ToggleSwitch
        uncheckedIcon={false}
        checkedIcon={false}
        height={20}
        width={40}
        onChange={(e) =>
          handleToggleCompetition({
            competitionId: competition.competitionId,
            e,
          })
        }
        checked={competition.showAllActions}
      />
    </CompetitionRow>
  );
};

export default PlaylistCompetitionHeader;

const CompetitionRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
  align-items: center;
  height: ${(props) => props.height}px;
  padding-left: 5px;
`;

const ToggleSwitch = styled(Switch)`
  scale: 0.9;
  margin-left: auto;
`;

const CompetitionTitle = styled(Link)`
  display: flex;
  color: white;
  font-size: 20px;
  text-decoration: none;
  white-space: nowrap;
  &:hover,
  &:active {
    text-decoration: underline;
    outline: none;
  }
  margin-left: 5px;
`;
