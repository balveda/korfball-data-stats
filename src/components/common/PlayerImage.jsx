import React from "react";
import styled from "styled-components";

const PlayerImage = ({ player, children }) => {
  return (
    <Container
      backgroundImage={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/players/${player.playerUrl}400-550.jpg`}
    >
      {children}
    </Container>
  );
};

export default PlayerImage;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100px;
`;
