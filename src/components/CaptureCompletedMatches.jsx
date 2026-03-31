import React, { useState } from "react";
import styled from "styled-components";

import CaptureCompetitionMatches from "./CaptureCompetitionMatches";
import DropDownSelector from "./common/DropDownSelector";
import PanelRow from "./common/PanelRow";

import { captureMatchesSortItems } from "data/matchesSortObjects";
import CaptureMatchesList from "./CaptureMatchesList";

const CaptureCompletedMatches = ({
  matches,
  competitions,
  teams,
  createMatchFromWK,
  goToMatchCapture,
  processCloneMatch,
  handleDeleteMatch,
}) => {
  const [sortItem, setSortItem] = useState(captureMatchesSortItems[0]);
  const handleSortChange = (newSortItem) => {
    setSortItem(newSortItem);
  };
  return (
    <Container>
      <Header>Completed matches</Header>
      <PanelRow>
        <FilterLabel>Sort by: </FilterLabel>
        <DropDownSelector
          items={captureMatchesSortItems}
          itemKey="id"
          valueKey="label"
          placeholder="Sort"
          width={300}
          onChange={handleSortChange}
          initialItem={sortItem}
          idRref="sortMatches"
        />
      </PanelRow>
      {sortItem.id === "competition" &&
        matches.length > 0 &&
        competitions
          .filter((competition) => {
            const checkMatch = matches.find(
              (m) => m.competitionId === competition.competitionId
            );
            return checkMatch;
          })
          .map((competition) => {
            return (
              <CaptureCompetitionMatches
                key={competition.competitionId}
                matches={matches.filter(
                  (m) => m.competitionId === competition.competitionId
                )}
                teams={teams}
                competitions={competitions.filter(
                  (c) => c.competitionId === competition.competitionId
                )}
                createMatchFromWK={createMatchFromWK}
                goToMatchCapture={goToMatchCapture}
                processCloneMatch={processCloneMatch}
                handleDeleteMatch={handleDeleteMatch}
              />
            );
          })}
      {sortItem.id !== "competition" && matches.length > 0 && (
        <CaptureMatchesList
          matches={matches.sort(sortItem.sortFunction)}
          teams={teams}
          competitions={competitions}
          createMatchFromWK={createMatchFromWK}
          goToMatchCapture={goToMatchCapture}
          processCloneMatch={processCloneMatch}
          handleDeleteMatch={handleDeleteMatch}
        />
      )}
      {matches.length === 0 && (
        <PanelRow>You do not have any completed matches yet</PanelRow>
      )}
    </Container>
  );
};

export default CaptureCompletedMatches;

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

const Header = styled.div`
  margin-top: 5px;
  display: flex;
  font-size: 18px;
  width: 100%;
  justify-content: center;
  margin: 10px 0;
  text-transform: uppercase;
`;

const FilterLabel = styled.div`
  display: flex;
  align-items: center;
  margin-right: 5px;
  font-size: 14px;
  padding: 5px;
`;
