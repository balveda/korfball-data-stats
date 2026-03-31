import React, { useRef } from "react";
import styled from "styled-components";

import VideoShortRangeInput from "./common/VideoShortRangeInput";

import {
  SET_ACTION_OFFSET_BEFORE,
  SET_ACTION_OFFSET_AFTER,
  SET_ACTION_CAPTION,
} from "hooks/allActionsTypes";

const VideoShortActionSettings = ({ action, dispatchVideoShortActions }) => {
  const captionInput = useRef(null);
  const handleInputChange = ({ type, value }) => {
    if (type === "before") {
      dispatchVideoShortActions({
        type: SET_ACTION_OFFSET_BEFORE,
        payload: {
          value,
          actionId: action.actionId,
        },
      });
    } else {
      dispatchVideoShortActions({
        type: SET_ACTION_OFFSET_AFTER,
        payload: {
          value,
          actionId: action.actionId,
        },
      });
    }
  };
  const handleCaptionChange = (value) => {
    dispatchVideoShortActions({
      type: SET_ACTION_CAPTION,
      payload: { value, actionId: action.actionId },
    });
  };
  return (
    <Container>
      <Row>
        <Text>Clip length</Text>
        <VideoShortRangeInput
          action={action}
          handleInputChange={handleInputChange}
        />
      </Row>
      <Row>
        <Text>Caption</Text>
        <CaptionInput
          value={action.caption}
          onChange={(e) => handleCaptionChange(e.target.value)}
          ref={captionInput}
        />
      </Row>
    </Container>
  );
};

export default VideoShortActionSettings;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 5px auto;
  align-items: center;
  height: 100%;
  width: 100%;
  background-color: ${(props) => props.theme.colours.mainPageBackground};
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  border-radius: 3px;
`;

const Row = styled.div`
  display: flex;
  width: 100%;
  padding: 0 5px;
  height: 100px;
`;

const Text = styled.div`
  display: flex;
  width: 100px;
  margin-top: auto;
`;

const CaptionInput = styled.input`
  display: flex;
  justify-content: center;
  flex-direction: column;
  height: 30px;
  padding: 4px;
  width: auto;
  outline: none;
  margin: 5px 0;
  color: white;
  background-color: transparent;
  border-color: ${(props) => props.theme.colours.whiteOpacity20};
  border-radius: 3px;
  &:focus {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
  flex-grow: 1;
`;
