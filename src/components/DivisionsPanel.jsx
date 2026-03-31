import React, { useState, useEffect } from "react";
import styled from "styled-components";

import PanelRow from "./common/PanelRow";
import DivisionsStats from "./DivisionsStats";

import { getDivisionsStats } from "../utils/updateStatsFunctions";

const DivisionsPanel = ({
  basePlayers,
  allActions,
  currentActionIndex,
  teams,
  actions,
}) => {
  const [divisions, setDivisions] = useState(null);
  useEffect(() => {
    const divisions = getDivisionsStats({ actions, teams });
    setDivisions(divisions);
  }, [actions, teams]);

  const currentAction = allActions.find(
    (a) => a.actionIndex === currentActionIndex
  );

  return (
    <Container>
      <PanelRow borderBottom></PanelRow>
      <TableBody>
        {divisions && (
          <DivisionsStats
            teams={teams}
            basePlayers={basePlayers}
            actions={actions}
            divisions={divisions}
            allActions={allActions}
          />
        )}
      </TableBody>
      {!currentAction && (
        <PanelRow>Division statistics will appear here</PanelRow>
      )}
    </Container>
  );
};

export default DivisionsPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 14px;
  width: 100%;
  height: 100%;
`;

const TableBody = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`;
