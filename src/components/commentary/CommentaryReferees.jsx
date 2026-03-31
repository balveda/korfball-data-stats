import React from "react";
import styled from "styled-components";

const CommentaryReferees = ({ match }) => {
  return (
    <Container>
      <Title>Referees</Title>
      <RefereesWrapper>
        {match.referee
          .filter(
            (r) =>
              r.role &&
              ["referee", "assistant referee"].includes(r.role.toLowerCase())
          )
          .map((referee) => {
            return (
              <RefereeWrapper key={referee.name}>
                <RefereeText>
                  {`${referee.name} from ${referee.country}`}
                </RefereeText>
              </RefereeWrapper>
            );
          })}
      </RefereesWrapper>
    </Container>
  );
};

export default CommentaryReferees;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const RefereesWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const Title = styled.div`
  display: flex;
  width: 100%;
  padding: 5px;
`;

const RefereeWrapper = styled.div`
  display: flex;
  width: 100%;
  padding: 5px;
`;

const RefereeText = styled.div`
  display: flex;
  flex: 1;
`;
