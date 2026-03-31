import React from "react";
import styled from "styled-components";

import { Keyboard } from "@styled-icons/material/Keyboard";

const CommentaryKeyboardCodes = ({ showApiFunctions, hideHeader }) => {
  return (
    <Container>
      {!hideHeader && (
        <HeaderRow stripe>
          <KeyboardIcon />
          <HeaderText>Keyboard controls</HeaderText>
        </HeaderRow>
      )}
      {showApiFunctions && (
        <Row>
          <KeyWrapper>
            <Key>R</Key>
          </KeyWrapper>
          <AfterLabel>Refresh from API</AfterLabel>
        </Row>
      )}
      <Row stripe>
        <SpaceWrapper>
          <SpaceKey>Space</SpaceKey>
        </SpaceWrapper>
        <AfterLabel>Switch attack/defence</AfterLabel>
      </Row>
      <Row>
        <KeyWrapper>
          <Key>&#8592;</Key>
        </KeyWrapper>
        <AfterLabel>Tab menu left</AfterLabel>
      </Row>
      <Row stripe>
        <KeyWrapper>
          <Key>&#8594;</Key>
        </KeyWrapper>
        <AfterLabel>Tab menu right</AfterLabel>
      </Row>

      <Row>
        <KeyWrapper>
          <Key>M</Key>
        </KeyWrapper>
        <AfterLabel>Open close side panel</AfterLabel>
      </Row>
      <Row stripe>
        <KeyWrapper>
          <Key showSmall={true}>Esc</Key>
        </KeyWrapper>
        <AfterLabel>Close everything</AfterLabel>
      </Row>
    </Container>
  );
};

export default CommentaryKeyboardCodes;

const KeyboardIcon = styled(Keyboard)`
  align-item: left;
  height: 36px;
  width: 40px;
  height: 40px;
`;

const AfterLabel = styled.div`
  display: flex;
  align-items: center;
  width: 50%;
  margin: 0 5px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding-left: 10px;
  margin-top: 5px;
`;

const Row = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  background-color: ${(props) =>
    props.stripe ? props.theme.commentary.colours.modalBackgroundStripe : null};
`;

const HeaderRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;

  justify-content: center;
  background-color: ${(props) =>
    props.stripe ? props.theme.commentary.colours.modalBackgroundStripe : null};
`;

const HeaderText = styled.div`
  display: flex;
  margin-left: 5px;
`;

const KeyWrapper = styled.div`
  display: flex;
  border: 2px solid
    ${(props) => props.theme.commentary.colours.buttonBorderActive};
  margin-left: 5px;
  border-radius: 5px;
  opacity: 1;
  margin: 10px 10px 10px 15px;
`;

const SpaceWrapper = styled.div`
  display: flex;
  border: 2px solid
    ${(props) => props.theme.commentary.colours.buttonBorderActive};
  border-radius: 5px;
  opacity: 1;
  margin: 10px 0px;
  justify-content: center;
`;

const Key = styled.div`
  display: flex;
  width: 25px;
  height: 25px;
  border-radius: 5px;
  justify-content: center;
  align-items: center;
  font-size: ${(props) => (props.showSmall ? "14px" : "18px")};
`;

const SpaceKey = styled.div`
  display: flex;
  width: 25px;
  height: 25px;
  border-radius: 5px;
  align-items: center;
  margin-left: 5px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text8}px;
  width: 46px;
  justify-content: center;
`;
