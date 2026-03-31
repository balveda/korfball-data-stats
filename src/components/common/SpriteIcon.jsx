import React from 'react';
import styled from 'styled-components';

const SpriteIcon = ({ item, height = 100, iconName }) => {
  if (!iconName && !item) return null;
  if (iconName) {
    const dimensions = { height: 60, width: 60 };
    switch (iconName) {
      case 'IKFLogo': {
        dimensions.height = 60;
        dimensions.width = 61;
        break;
      }
      case 'KLLogo': {
        dimensions.height = 70;
        dimensions.width = 60;
        break;
      }
      default:
    }
    const scale = height / dimensions.height;
    const width = dimensions.width * scale;
    return (
      <Wrapper height={height} width={width}>
        <Inner className={`bg-${iconName}`} scale={scale} />
      </Wrapper>
    );
  }
  if (item.logoType === 'worldFlags1') {
    const width = Math.floor((height * 60) / 37);
    // const width = Math.floor((height * 60) / 30);
    const scale = height / 37;
    return (
      <Wrapper height={height} width={width}>
        <Inner
          className={`fflag ff-xl fflag-${item.logoIdentifier}`}
          scale={scale}
        />
      </Wrapper>
    );
  }
  if (item.logoType === 'customLogos1') {
    const itemHeight = item.logoDimensions?.height
      ? item.logoDimensions.height
      : 60;
    const itemWidth = item.logoDimensions?.width
      ? item.logoDimensions.width
      : 90;
    const scale = height / itemHeight;
    const width = Math.floor(itemWidth * scale);
    return (
      <Wrapper height={height} width={width}>
        <Inner className={`bg-${item.logoIdentifier}`} scale={scale} />
      </Wrapper>
    );
  }
  return null;
};

export default SpriteIcon;

const Wrapper = styled.div`
  display: flex;
  height: ${(props) => props.height}px;
  width: ${(props) => props.width}px;
  position: relative;
`;

const Inner = styled.div`
  position: absolute;
  display: flex;
  top: 0;
  left: 0;
  transform: ${(props) => `scale(${props.scale})`};
  transform-origin: top left;
`;
