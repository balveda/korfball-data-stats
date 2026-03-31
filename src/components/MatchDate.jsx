import React from "react";
import styled from "styled-components";

const MatchDate = ({ match }) => {
  const date = new Date(match.date);
  return (
    <Container>
      {match.date && (
        <StatWrapper>
          <Stat>
            {date.toLocaleString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </Stat>
        </StatWrapper>
      )}
    </Container>
  );
};

export default MatchDate;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  margin-top: 5px;
  flex-wrap: wrap;
  padding: 5px;
`;

const StatWrapper = styled.div`
  display: flex;
`;

const Stat = styled.div``;
