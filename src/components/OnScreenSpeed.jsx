import React, { useState, useRef, useEffect } from "react";
import styled, { keyframes } from "styled-components";

import { Speed as SpeedIcon } from "@styled-icons/material/Speed";

function OnScreenSpeed({ videoState }) {
  const timer = useRef();
  const currentVideoSpeed = useRef();
  const [visible, setVisible] = useState(true);
  const { videoSpeed } = videoState;

  useEffect(() => {
    if (currentVideoSpeed.current !== videoSpeed) {
      setVisible(true);
      timer.current = setInterval(() => {
        setVisible(false);
      }, 1000);
    }
    return () => clearInterval(timer.current);
  }, [videoSpeed]);

  return (
    <Container>
      {visible && (
        <Wrapper>
          <IconWrapper width={40} height={40}>
            <SpeedIcon />
          </IconWrapper>
          <Text fontSize={22}>{`x${videoSpeed}`}</Text>
        </Wrapper>
      )}
    </Container>
  );
}

export default OnScreenSpeed;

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
  top: 90%;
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

const IconWrapper = styled.div`
  display: flex;
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
  margin: auto;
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
