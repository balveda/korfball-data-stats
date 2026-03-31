import React from "react";
import styled from "styled-components";

import { TeamToken } from "./common/Tokens";

import SpriteIcon from "./common/SpriteIcon";

import { labelFormats } from "../utils/formatText";

const DataAttributePanel = ({
  dataAttributeObject,
  team,
  averageData,
  leagues,
  competitions,
}) => {
  const activeLeagues = leagues.filter((l) => l.active);
  const winLossFactor = dataAttributeObject.winLossFactor;
  const totalMatchesToCompare =
    winLossFactor.win + winLossFactor.loss + winLossFactor.draw;
  return (
    <Container>
      <Header>{dataAttributeObject.description}</Header>
      <Row>
        {activeLeagues.map((league) => {
          return (
            <LeagueLogoWrapper key={league.leagueId}>
              <SpriteIcon item={league} height={22} />
            </LeagueLogoWrapper>
          );
        })}
        {`The average for ${
          competitions.length === 1
            ? competitions[0].competitionName
            : activeLeagues.length === 1
            ? `${activeLeagues[0].label}`
            : `these leagues`
        } is ${labelFormats[dataAttributeObject.valueFormat](
          averageData[dataAttributeObject.dataAttribute]
        )}`}
      </Row>
      <Row>
        <TeamToken team={team} />
        {dataAttributeObject.functions.teamSummary(
          team[dataAttributeObject.dataAttribute],
          labelFormats[dataAttributeObject.valueFormat]
        )}
      </Row>
      <Row>
        {`In ${labelFormats["percentage0"](
          winLossFactor.win / totalMatchesToCompare
        )} of matches, the team with the highest ${dataAttributeObject.label.toLowerCase()} won`}
      </Row>
      <Row>
        {`In ${labelFormats["percentage0"](
          winLossFactor.loss / totalMatchesToCompare
        )} of matches, the team with the highest ${dataAttributeObject.label.toLowerCase()} lost`}
      </Row>
      {winLossFactor.draw > 0 && (
        <Row>
          {`${labelFormats["percentage0"](
            winLossFactor.draw / totalMatchesToCompare
          )} of matches were drawn`}
        </Row>
      )}
    </Container>
  );
};

export default DataAttributePanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  width: 100%;
  color: white;
  position: relative;
  padding-right: 10px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
`;

const Row = styled.div`
  display: flex;
  width: 100%;
  padding: 4px;
  line-height: 1.5;
  align-items: center;
`;

const LeagueLogoWrapper = styled.div`
  display: flex;
  align-items: center;
  padding: 5px;
`;

const Header = styled.div`
  display: flex;
  width: 100%;
  justify-content: center;
  padding: 5px;
  position: relative;
`;
