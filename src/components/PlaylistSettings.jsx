import React, { useRef } from "react";
import styled from "styled-components";

import SecondsRangeInput from "./common/SecondsRangeInput";

const PlaylistSettings = ({
  playlistState,
  setPlaylistState,
  loopPlaylist,
  setLoopPlaylist,
}) => {
  const offsetBeforeRef = useRef();
  offsetBeforeRef.current = playlistState.offsetBefore;
  const offsetBefore = offsetBeforeRef.current;
  const offsetAfter = playlistState.offsetAfter;

  const handleSetLoopPlaylist = (e) => {
    setLoopPlaylist(e.target.checked);
  };

  const setOffset = (offset) => {
    setPlaylistState({ ...playlistState, ...offset });
  };

  return (
    <Container>
      <SecondsRangeWrapper>
        <RangeInputLabel>{`Clip: ${
          offsetBefore + offsetAfter
        }s`}</RangeInputLabel>
        <SecondsRangeInput
          offsetBefore={offsetBefore}
          offsetAfter={offsetAfter}
          setOffset={setOffset}
        />
      </SecondsRangeWrapper>
      <LoopText>Loop</LoopText>
      <LoopCheckbox
        type="checkbox"
        checked={loopPlaylist}
        onChange={(e) => handleSetLoopPlaylist(e)}
      />
    </Container>
  );
};

export default PlaylistSettings;

const Container = styled.div`
  display: flex;
  background-color: ${(props) => props.theme.colours.blackOpacity20};
  user-select: none;
  align-items: center;
  position: relative;
  width: 100%;
  width: 500px;
  margin: 0 auto;
`;

const SecondsRangeWrapper = styled.div`
  display: flex;
  align-items: center;
  flex: 1;
  margin-bottom: 10px;
  padding-left: 5px;
  padding-bottom: 15px;
`;

const RangeInputLabel = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  white-space: nowrap;
  margin-top: 15px;
`;

const LoopCheckbox = styled.input`
  margin-top: 5px;
  margin-right: 10px;
  height: 22px;
  width: 22px;
  display: flex;
  justify-content: center;
  flex-direction: column;
  cursor: pointer;
  background-color: ${(props) => props.theme.colours.navbarBackground};
`;

const LoopText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  align-items: center;
  margin-left: auto;
`;
