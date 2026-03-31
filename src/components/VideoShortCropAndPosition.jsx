import ReactCrop, { centerCrop, makeAspectCrop } from "react-image-crop";

import React, { useState, useEffect } from "react";
import styled from "styled-components";

const VideoShortCropAndPosition = ({ height, width, handleCompletedCrop }) => {
  const [crop, setCrop] = useState();

  const aspect = 9 / 16;
  function centerAspectCrop(mediaWidth, mediaHeight, aspect) {
    return centerCrop(
      makeAspectCrop(
        {
          unit: "%",
          width: 90,
        },
        aspect,
        mediaWidth,
        mediaHeight
      ),
      mediaWidth,
      mediaHeight
    );
  }

  useEffect(() => {
    if (!crop) {
      setCrop(centerAspectCrop(width, height, aspect));
    }
  }, [aspect, crop, height, width]);
  return (
    <ReactCrop
      crop={crop}
      onChange={(_, percentCrop) => setCrop(percentCrop)}
      onComplete={(_, percentCrop) => handleCompletedCrop(percentCrop)}
      aspect={aspect}
      keepSelection={true}
    >
      <Container width={width} height={height}></Container>
    </ReactCrop>
  );
};

export default VideoShortCropAndPosition;

const Container = styled.div`
  display: flex;
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
`;
