import React from "react";
import styled from "styled-components";

import PanelRow from "./common/PanelRow";

import { labelFormats } from "../utils/formatText";

import { DivisionToken } from "./common/Tokens";
import { CREATE_MODAL_OBJECT } from "../context/uiStateTypes";

const DivisionHeader = ({ teams, division, dispatchUiState }) => {
  return (
    <PanelRow
      borderBottom
      onClick={(event) =>
        dispatchUiState({
          type: CREATE_MODAL_OBJECT,
          payload: {
            value: {
              modalType: "division",
              divisionLabel: division.divisionLabel,
              modalId: division.divisionLabel,
              x: event.clientX,
              y: event.clientY,
              headerText: "Division details",
              customPosition: true,
            },
          },
        })
      }
    >
      <StatRowLeft>
        <DivisionToken
          divisionLabel={division.divisionLabel}
          team={teams.find((t) => t.teamId === division.teamId)}
        />
        <StatusText>{division.label}</StatusText>
      </StatRowLeft>
      <StatRowRight>
        <RowText>{`${division.numberOfAttacks} attacks`}</RowText>
        <RowText>{`${division.goals} goals`}</RowText>
        {division.numberOfAttacks > 0 && (
          <RowText>{`success: ${labelFormats.percentage0(
            division.goals / division.numberOfAttacks
          )}`}</RowText>
        )}
      </StatRowRight>
    </PanelRow>
  );
};

export default DivisionHeader;

const StatRowRight = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-left: auto;
`;

const StatRowLeft = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-right: 10px;
`;

const StatusText = styled.div`
  display: flex;
  margin-left: 5px;
  margin-right: 10px;
`;

const RowText = styled.div`
  display: flex;
  margin-right: 5px;
`;
