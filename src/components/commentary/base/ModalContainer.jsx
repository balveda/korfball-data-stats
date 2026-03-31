import React from "react";
import styled from "styled-components";

import Backdrop from "./Backdrop";

const ModalContainer = ({
  children,
  backdropSuperDark,
  closeFunction,
  ...props
}) => {
  return (
    <Container>
      <Backdrop
        closeFunction={closeFunction}
        backdropSuperDark={backdropSuperDark}
      />
      <InnerContainer {...props}>{children}</InnerContainer>;
    </Container>
  );
};

export default ModalContainer;

const Container = styled.div`
  position: fixed;
  left: 0;
  top: 0;
  display: flex;
  width: 100%;
  z-index: 10005;
  height: 100vh;
`;

const InnerContainer = styled.div`
  display: flex;
  flex-direction: column;
  border-radius: 5px;
  color: ${(props) => props.theme.commentary.colours.modalText};
  background-color: ${(props) =>
    props.theme.commentary.colours.modalBackground};
  box-shadow: 0 4px 6px 0 hsla(0, 0%, 0%, 0.5);
  border: 3px solid ${(props) => props.theme.commentary.colours.modalBorder};
  width: 100%;
  max-width: ${(props) =>
    props.maxWidth ? props.maxWidth : props.theme.layout.maxAppWidth}px;
  margin: auto;
  padding: 5px;
  position: relative;
  z-index: 20000;
`;
