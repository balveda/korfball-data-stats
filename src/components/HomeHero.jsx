import React from "react";
import styled from "styled-components";

const HomeHero = () => {
  return (
    <Container>
      <Row>
        <Column>
          <HeaderText>Watch korfball the easy way</HeaderText>
        </Column>
        <Column>
          <ListText>One click highlights</ListText>
          <ListText>Players playlists</ListText>
          <ListText>Automatic highlights</ListText>
        </Column>
      </Row>
    </Container>
  );
};

export default HomeHero;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 400px;
  padding: 10px;
  margin: 10px 10px 30px 10px;
  background-color: ${(props) => props.theme.colours.mainAccentBackground};
`;

const Row = styled.div`
  display: flex;
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  height: 100%;
  justify-content: space-between;
`;

const HeaderText = styled.h1`
  font-size: 42px;
  min-height: 50px;
  padding: 0 20px;
  line-height: 1.3;
`;

const ListText = styled.div`
  display: flex;
  font-size: 32px;
`;
