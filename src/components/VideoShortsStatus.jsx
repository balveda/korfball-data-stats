import React from "react";
import styled from "styled-components";

import CustomIcon from "components/common/CustomIcon";

const VideoShortStatus = ({ actions, handleCreateVideo }) => {
  const numberOfClips = actions.filter((a) => a.show).length;
  const lengthOfVideo = actions
    .filter((a) => a.show)
    .reduce((acc, val) => {
      return val.offsetBefore || val.offsetAfter
        ? acc + val.offsetBefore + val.offsetAfter
        : acc + 6;
    }, 0);

  return (
    <Container>
      <Section>{`Clips: ${numberOfClips}`}</Section>
      <Section>{`Time: ${lengthOfVideo}s`}</Section>
      {numberOfClips > 0 && (
        <IconWrapper size={40} onClick={handleCreateVideo}>
          <CustomIcon
            iconType="createVideo"
            size={30}
            fill="#fff"
            stroke="#000"
          />
        </IconWrapper>
      )}
    </Container>
  );
};

export default VideoShortStatus;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  margin: 5px auto;
  align-items: center;
  height: 100%;
  padding: 5px;
  width: 100%;
  background-color: ${(props) => props.theme.colours.mainPageBackground};
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  border-radius: 3px;
`;

const Section = styled.div`
  display: flex;
  flex: 1;
`;

const IconWrapper = styled.div`
  display: flex;
  cursor: pointer;
  height: ${(props) => (props.size ? `${props.size}px` : "14px")};
  width: ${(props) => (props.size ? `${props.size}px` : "14px")};
  opacity: 0.8;
  &:hover {
    opacity: 1;
  }
`;
