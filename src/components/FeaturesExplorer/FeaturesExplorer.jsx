import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import AboutHeroSections from "./AbooutHeroSection";

const FeatureExplorer = () => {
  return (
    <Container>
      <Row>
        <Section>
          <TitleText>
            Korfball data capture and visualisation from online video
          </TitleText>
          <FeatureText>
            Linking korfball data to video allows for greater insight for
            coaches and players as well more accesible entertainment for
            korfball fans.
          </FeatureText>
          <FeatureText>
            Create custom playlists from korfball matches without video editing.
          </FeatureText>
          <FeatureText>
            View only the actions that you choose from your favourite team or
            player.
          </FeatureText>
          <FeatureText>
            In-game statistics and charts allows you to view the state of the
            match as you watch it.
          </FeatureText>
          <FeatureText>Still a work in progress, so be nice!</FeatureText>
          <ButtonRow>
            <ActionButtonWrapper>
              <ActionButton to="/matches">Show me the action!</ActionButton>
            </ActionButtonWrapper>
          </ButtonRow>
        </Section>
        <Section>
          <AboutHeroSections />
        </Section>
      </Row>
    </Container>
  );
};

export default FeatureExplorer;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: auto;
  background-size: cover;
  background-repeat: no-repeat;
  background-position: center center;
  min-height: 600px;
  color: white;
  align-items: center;
  @media (min-width: 1000px) {
    padding: 0 15px;
    border-radius: 6px;
    box-shadow: 0 4px 6px 0 hsla(0, 0%, 0%, 0.5);
    margin: 10px 0;
    background-image: ${`url("${process.env.REACT_APP_AMAZON_IMAGES_URI}images/backgrounds/matchCropped-min.jpg")}`};
  }
`;

const Row = styled.div`
  display: flex;
  flex-direction: column;
  padding: 0;
  padding: 10px 0;
  align-items: center;
  justify-content: space-between;
  @media (min-width: 1000px) {
    margin: 0 30px;
    padding: 20px 0;
    flex-direction: row;
    padding: 30px 0;
  }
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 15px;
  background-color: ${(props) => props.theme.colours.navbarBackground90};
  box-shadow: 0 4px 6px 0 hsla(0, 0%, 0%, 0.5);
  text-align: center;
  height: 100%;
  margin: 10px 0 10px 0;
  border-radius: 0;
  @media (min-width: 768px) {
    align-items: center;
    margin: 10px 40px;
    border-radius: 6px;
  }
  @media (min-width: 1000px) {
    align-items: center;
    margin: 10px;
  }
`;

const ButtonRow = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  align-items: center;
  justify-content: center;
  margin-bottom: 6px;
  margin-top: auto;
  @media (min-width: 768px) {
    align-items: center;
    flex-direction: row;
  }
`;

const ActionButtonWrapper = styled.div`
  display: flex;
  @media (min-width: 768px) {
    margin-left: ${(props) => (props.left ? "auto" : "15px")};
    margin-right: ${(props) => (props.right ? "auto" : "15px")};
  }
`;

const ActionButton = styled(Link)`
  display: flex;
  flex-direction: column;
  width: 200px;
  align-items: center;
  text-align: center;
  border-radius: 6px;
  background-color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  color: white;
  margin: 6px auto 6px auto;
  padding: 6px;
  text-decoration: none;
  outline: none;
  border: 1px solid transparent;
  &:hover {
    border: 1px solid white;
  }
`;

const FeatureText = styled.p`
  font-size: 20px;
  color: lightgray;
  line-height: 1.3;
`;

const TitleText = styled.h1`
  margin: 10px;
  text-align: center;
  font-size: 32px;
  line-height: 1.1;
`;
