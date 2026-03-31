import React, { useRef, useState, useEffect } from "react";
import styled, { keyframes } from "styled-components";

import { NavigateNext } from "@styled-icons/material/NavigateNext";

const heroSlotElements = [
  {
    title: "Create custom highlights",
    text: "Choose from preset highlights or create your own hightlight package without video editing",
    image: "images/elements/create-custom-highlights.jpg",
  },
  {
    title: "Player highlights",
    text: "Focus on your favourite players and view their key actions in a playlist",
    image: "images/elements/create-player-highlights.jpg",
  },
  {
    title: "In-game statistics",
    text: "View tables and charts of the current state of the match updated as the match plays",
    image: "images/elements/get-in-game-stats.jpg",
  },
];

const AboutHeroSection = () => {
  const heroTimer = useRef(null);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
  useEffect(() => {
    heroTimer.current = setInterval(() => {
      setCurrentHeroIndex((currentHeroIndex) =>
        currentHeroIndex === heroSlotElements.length - 1
          ? 0
          : currentHeroIndex + 1
      );
    }, 18000);
    return () => clearInterval(heroTimer.current);
  }, []);
  const slot = heroSlotElements[currentHeroIndex];
  const { image, title, text } = slot;

  return (
    <Container>
      <ContainerRow>
        <Item flex={1}>
          <Image
            src={`${process.env.REACT_APP_AMAZON_IMAGES_URI}${image}`}
            alt={title}
            title={title}
          />
          <ItemText>
            <TitleText>{title}</TitleText>
            <FeatureText>{text}</FeatureText>
          </ItemText>
        </Item>
      </ContainerRow>
      <ButtonRow>
        <NavigateButton
          onClick={() => {
            clearInterval(heroTimer.current);
            setCurrentHeroIndex(
              currentHeroIndex === 0
                ? heroSlotElements.length - 1
                : currentHeroIndex - 1
            );
          }}
          left
        >
          <LeftIcon />
        </NavigateButton>
        <NavigateButton
          onClick={() => {
            clearInterval(heroTimer.current);
            setCurrentHeroIndex(
              currentHeroIndex === heroSlotElements.length - 1
                ? 0
                : currentHeroIndex + 1
            );
          }}
          right
        >
          <RightIcon />
        </NavigateButton>
      </ButtonRow>
    </Container>
  );
};

export default AboutHeroSection;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
`;

const ItemText = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 125px;
`;

const FeatureText = styled.div`
  text-align: center;
  font-size: 20px;
  min-height: 50px;
  padding: 0 20px;
  color: lightgray;
  line-height: 1.3;
`;

const TitleText = styled.div`
  width: 100%;
  padding: 10px;
  font-size: 20px;
  line-height: 1.2;
  text-align: center;
`;

const NavigateButton = styled.div`
  display: flex;
  width: 100px;
  height: 50px;
  border-radius: 6px;
  background-color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  margin-left: ${(props) => (props.left ? "auto" : "5px")};
  margin-right: ${(props) => (props.right ? "auto" : "5px")};
  border: 1px solid transparent;
  &:hover {
    border: 1px solid white;
  }
`;

const fadeIn = keyframes`
  0%{
    opacity: 0
  }
  100%{
    opacity: 1
  }
`;

const Image = styled.img`
  display: flex;
  flex-direction: column;
  opacity: 1;
  animation: ${fadeIn} 1s linear;
  box-shadow: 0 4px 6px 0 hsla(0, 0%, 0%, 0.5);
  border-radius: 5px;
  width: 100%;
  padding: 10px;
  @media (min-width: 1000px) {
    padding: 0;
    width: 356px;
    height: 220px;
  }
`;

const ContainerRow = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 1000px;
  margin: 5px auto;
  @media (min-width: 768px) {
    display: flex;
    justify-content: space-between;
    flex-direction: row;
  }
`;

const ButtonRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  margin-top: auto;
  margin-bottom: 6px;
`;

const Item = styled.div`
  display: flex;
  flex-direction: column;
  flex: ${(props) => props.flex};
  margin-bottom: 5px;
  align-items: center;
  text-align: left;
`;

const RightIcon = styled(NavigateNext)`
  height: 32px;
  margin: auto;
  ${NavigateButton}:hover & {
    fill: black;
  }
`;

const LeftIcon = styled(RightIcon)`
  transform: rotate(180deg);
`;
