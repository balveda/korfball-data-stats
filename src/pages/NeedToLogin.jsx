import React from "react";
import styled from "styled-components";

const NeedToLogin = () => {
  return (
    <Container>
      <Text>You need to log in to view this page</Text>
    </Container>
  );
};

export default NeedToLogin;

const Container = styled.div`
  display: flex;
  margin: auto;
  min-height: calc(100vh - 60px);
  color: ${(props) => props.theme.colours.mainColour};
  padding-top: 100px;
`;

const Text = styled.div`
  margin-top: 30px;
  display: flex;
  font-size: 18px;
  width: 100%;
  justify-content: center;
  margin-bottom: 5px;
`;
