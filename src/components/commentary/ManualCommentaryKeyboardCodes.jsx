import React from "react";
import styled from "styled-components";

import { Keyboard } from "@styled-icons/material/Keyboard";

const ManualCommentaryKeyboardCodes = () => {
  return (
    <Container>
      <Row stripe>
        <KeyboardIcon />
        <OptionLabel>Keyboard controls</OptionLabel>
      </Row>

      <Row>
        <SpaceWrapper>
          <SpaceKey>Space</SpaceKey>
        </SpaceWrapper>
        <AfterLabel>Switch attack/defence</AfterLabel>
      </Row>
      <Row stripe>
        <KeyWrapper>
          <Key>S</Key>
        </KeyWrapper>
        <AfterLabel>Toggle show only subs</AfterLabel>
      </Row>
      <Row>
        <KeyWrapper>
          <Key>M</Key>
        </KeyWrapper>
        <AfterLabel>Open close side panel</AfterLabel>
      </Row>
      <Row stripe>
        <KeyWrapper>
          <Key makeSmaller={true}>Esc</Key>
        </KeyWrapper>
        <AfterLabel>Close everything</AfterLabel>
      </Row>
    </Container>
  );
};

export default ManualCommentaryKeyboardCodes;

const KeyboardIcon = styled(Keyboard)`
  align-item: left;
  height: 36px;
  margin-left: 10px;
  margin-top: 5px;
  width: 40px;
  height: 40px;
`;

const OptionLabel = styled.div`
  display: flex;
  align-items: center;
  width: 50%;
  margin: 0 auto 0 10px;
`;

const AfterLabel = styled.div`
  display: flex;
  align-items: center;
  width: 50%;
  margin: 0 5px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
`;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding-left: 10px;
`;

const Row = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  background-color: ${(props) =>
    props.stripe ? props.theme.commentary.colours.modalBackgroundStripe : null};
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
  font-size: ${(props) => (props.makeSmaller ? "14px" : "18px")};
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
