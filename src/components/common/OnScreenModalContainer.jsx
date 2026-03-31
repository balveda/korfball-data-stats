import React from 'react';
import styled from 'styled-components';

import { Close as CloseIcon } from '@styled-icons/material/Close';

import PanelRow from './PanelRow';
import IconWrapper from './IconWrapper';

const OnScreenModalContainer = ({
  headerText,
  children,
  closeFunction,
  ...rest
}) => {
  return (
    <Container>
      <Header>
        <HeaderText>{headerText}</HeaderText>
        <CloseIconWrapper onClick={() => closeFunction()} size={22}>
          <CloseIcon />
        </CloseIconWrapper>
      </Header>
      <InnerContainer {...rest}>{children}</InnerContainer>
    </Container>
  );
};

export default OnScreenModalContainer;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  position: absolute;
  margin: auto;
  z-index: 4000000;
  background-color: ${(props) => props.theme.colours.onScreenBackground};
  border-radius: 4px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
`;

const Header = styled(PanelRow)`
  padding: 5px;
  align-items: center;
`;

const HeaderText = styled.div`
  display: flex;
  text-transform: upperCase;
  margin-left: 5px;
`;

const CloseIconWrapper = styled(IconWrapper)`
  display: flex;
  align-items: center;
  margin-left: auto;
`;

const InnerContainer = styled.div`
  display: flex;
  flex-direction: column;
  color: ${(props) => props.theme.commentary.colours.modalText};
  box-shadow: 0 4px 6px 0 hsla(0, 0%, 0%, 0.5);
  border: 3px solid ${(props) => props.theme.commentary.colours.modalBorder};
  max-width: ${(props) =>
    props.maxWidth ? props.maxWidth : props.theme.layout.maxAppWidth}px;
  margin: auto;
  position: relative;
  z-index: 20001;
`;
