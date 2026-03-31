import React from "react";
import styled from "styled-components";

import { Close as CloseIcon } from "@styled-icons/material/Close";

import useKeyboard from "../../hooks/useKeyboard";

import Backdrop from "../base/Backdrop";
import IconWrapper from "./IconWrapper";

const ModalContainer = ({
  children,
  backdropSuperDark,
  closeFunction,
  title,
  ...props
}) => {
  const onMatchKeyDown = (event) => {
    if (event.code === "Escape") {
      closeFunction(false);
    }
  };
  useKeyboard(onMatchKeyDown);
  return (
    <Container>
      <Backdrop
        closeFunction={closeFunction}
        backdropSuperDark={backdropSuperDark}
      />
      <InnerContainer {...props}>
        <Header>
          {title && <HeaderText>{title}</HeaderText>}
          <CloseIconWrapper
            size={28}
            onClick={() => {
              closeFunction(false);
            }}
          >
            <CloseIcon />
          </CloseIconWrapper>
        </Header>
        {children}
      </InnerContainer>
      ;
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
  z-index: 5000;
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
  border: 1px solid ${(props) => props.theme.commentary.colours.modalBorder};
  width: 100%;
  max-width: ${(props) =>
    props.maxWidth ? props.maxWidth : props.theme.layout.maxAppWidth}px;
  margin: auto;
  padding: 5px;
  z-index: 20000;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  user-select: none;
  border-bottom: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  position: relative;
  padding: 5px;
  min-height: 40px;
`;

const HeaderText = styled.div`
  display: flex;
  padding-left: 5px;
  text-transform: uppercase;
  margin-right: auto;
`;

const CloseIconWrapper = styled(IconWrapper)`
  position: absolute;
  top: 0;
  right: 0;
  border-radius: 50%;
  border: 1px solid transparent;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.menuIconHoverColour};
  }
  cursor: pointer;
`;
