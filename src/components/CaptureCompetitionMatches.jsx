import React from "react";
import styled from "styled-components";

import CaptureMatchesList from "./CaptureMatchesList";
import MenuContainer from "./common/MenuContainer";
import SpriteIcon from "./common/SpriteIcon";

const CaptureCompetitionMatches = ({
  matches,
  competitions,
  teams,
  createMatchFromWK,
  goToMatchCapture,
  processCloneMatch,
  handleDeleteMatch,
}) => {
  if (matches.length === 0) return null;
  const competition = competitions.length === 1 ? competitions[0] : null;
  return (
    <Container>
      <TableContainer>
        {competition && (
          <TableHeader
            showBorderBottom={false}
            colour={competition.colour}
            textColour={competition.textColour}
          >
            <SpriteIcon item={competition} height={24} />
            <MenuText>{competition.competitionTitle}</MenuText>
          </TableHeader>
        )}
        {matches.length > 0 && (
          <CaptureMatchesList
            matches={matches}
            teams={teams}
            competitions={competitions}
            createMatchFromWK={createMatchFromWK}
            goToMatchCapture={goToMatchCapture}
            processCloneMatch={processCloneMatch}
            handleDeleteMatch={handleDeleteMatch}
          />
        )}
      </TableContainer>
    </Container>
  );
};

export default CaptureCompetitionMatches;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: auto;
  width: 100%;
  font-size: 14px;
  margin-bottom: 20px;
  padding-bottom: 10px;
  max-width: ${(props) => (props.theme.layout.maxAppWidth * 2) / 3}px;
`;

const TableHeader = styled(MenuContainer)`
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
  padding: 5px;
  border-radius: 0;
`;

const TableContainer = styled.div`
  display: flex;
  flex-direction: column;
  margin-left: auto;
  margin-right: auto;
  width: 100%;
`;

const MenuText = styled.div`
  display: flex;
  margin-right: 5px;
  margin-left: 5px;
`;
