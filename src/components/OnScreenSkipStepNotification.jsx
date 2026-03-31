import React, { useState, useRef, useEffect } from "react";
import styled, { keyframes } from "styled-components";

import { navigationTypes } from "../utils/getNavigationTypes";

function OnScreenSkipStepNotification({ videoState }) {
  const timer = useRef();
  const recentNavigationType = useRef();
  const [visible, setVisible] = useState(true);
  const { currentNavigationType } = videoState;
  const navigationType = navigationTypes.find(
    (t) => t.type === currentNavigationType
  );

  useEffect(() => {
    if (recentNavigationType.current !== currentNavigationType) {
      setVisible(true);
      timer.current = setInterval(() => {
        setVisible(false);
      }, 1000);
    }
    return () => clearInterval(timer.current);
  }, [currentNavigationType]);

  if (!navigationType) return null;
  return (
    <Container>
      {visible && (
        <Wrapper>
          <Text fontSize={22}>{`Skip step: +/- ${navigationType.label}`}</Text>
        </Wrapper>
      )}
    </Container>
  );
}

export default OnScreenSkipStepNotification;

const fadeOut = keyframes`
  from {
    visibility: 'visible'
  }

  to {
    visibility: 'hidden'
  }
`;

const Container = styled.div`
  display: flex;
  position: absolute;
  top: 87%;
  left: 50%;
  transform: translate(-50%, -50%);
  opacity: 0.9;
  border-radius: 10px;
  color: white;
  ${
    "" /* background-color: ${(props) => props.theme.colours.blackOpacity60}; */
  }
  z-index: 100000;
  animation: ${fadeOut} 2s linear;
`;

const Wrapper = styled.div`
  display: flex;
  border-radius: 10px;
  padding: 10px;
`;

const Text = styled.div`
  display: flex;
  align-items: center;
  font-size: ${(props) => props.fontSize}px;
  margin-left: ${(props) => (props.marginLeft ? `${props.marginLeft}px` : "")};
  margin-right: ${(props) =>
    props.marginRight ? `${props.marginRight}px` : ""};
`;
