import React from "react";
import styled from "styled-components";
import { useParams } from "react-router-dom";

import WkPlayerData from "components/WkPlayerData";

const WkPlayer = () => {
  const { playerUrl, rawCompetitionId } = useParams();
  const competitionId = parseInt(rawCompetitionId, 10);
  return (
    <Container>
      <WkPlayerData
        playerUrl={playerUrl}
        competitionId={competitionId}
        setMetaData={true}
      />
    </Container>
  );
};

export default WkPlayer;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  height: 100%;
  padding: 80px 5px 5px 5px;
  min-height: calc(100vh - 50px);
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  background-color: ${(props) => props.theme.colours.mainPageBackground};
`;
