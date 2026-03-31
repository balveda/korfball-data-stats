import React from "react";
import styled from "styled-components";

import ModalContainer from "../commentary/base/ModalContainer";

const ConfirmationDialog = ({ confirmationFunction, confirmationQuestion }) => {
  return (
    <ModalContainer
      maxWidth={500}
      backdropSuperDark={true}
      closeFunction={() => {}}
    >
      <Container>
        <HeaderRow>{confirmationQuestion}</HeaderRow>
        <ButtonRow>
          <MetaButton>
            <ButtonText onClick={() => confirmationFunction(false)}>
              No
            </ButtonText>
          </MetaButton>
          <MetaButton>
            <ButtonText onClick={() => confirmationFunction(true)}>
              Yes
            </ButtonText>
          </MetaButton>
        </ButtonRow>
      </Container>
    </ModalContainer>
  );
};

export default ConfirmationDialog;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  border-radius: 5px;
  color: ${(props) => props.theme.commentary.colours.modalText};
  background-color: ${(props) =>
    props.theme.commentary.colours.modalBackground};
  box-shadow: 0 4px 6px 0 hsla(0, 0%, 0%, 0.5);
  max-width: ${(props) =>
    props.maxWidth ? props.maxWidth : props.theme.layout.maxAppWidth}px;
  margin: auto;
  width: 100%;
  padding: 5px;
  position: relative;
  z-index: 20001;
  padding: 10px;
  align-items: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const HeaderRow = styled.div`
  display: flex;
  width: 100%;
  justify-content: center;
  opacity: 0.8;
  text-align: center;
`;

const ButtonRow = styled.div`
  display: flex;
  flex-direction: row;
  padding: 10px;
  justify-content: ${(props) => (props.alignRight ? "right" : "left")};
  align-items: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  text-decoration: none;
  &:hover {
    border: 2px solid ${(props) => props.theme.colours.buttonBorderActive};
    opacity: ${(props) => (props.active ? 1 : 0.8)};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
  padding: 5px;
  width: ${(props) => props.theme.commentary.fontSizes.text1 * 2}px;
  justify-content: center;
  opacity: ${(props) => (props.active ? 1 : 0.7)};
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  border: ${(props) =>
    props.active
      ? `2px solid ${props.theme.commentary.colours.buttonBorderActive}`
      : "2px solid transparent"};
  user-select: none;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin: 2px;
  text-decoration: none;
  width: ${(props) => (props.width ? props.width : null)};
`;
