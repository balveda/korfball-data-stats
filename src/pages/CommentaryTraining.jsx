import React from "react";
import styled from "styled-components";

import ContactForm from "components/ContactForm";
import { TwitterVideoEmbed } from "react-twitter-embed";

const CommentaryTraining = () => {
  return (
    <Container>
      <MainImageContainer
        backgroundImage={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/commentary/tomandmanon.jpg`}
      >
        <HeaderText>
          Introduction to Korfball Commentary{" "}
          <SmallerHeaderText>Training course</SmallerHeaderText>
        </HeaderText>
        <SubHeaderText>Designed and delivered by Tom Brady</SubHeaderText>
      </MainImageContainer>

      <MainSection>
        <p>
          Commentating on a korfball match can be fun and very rewarding.
          Commentary on korfball matches has a large effect on viewer enjoyment
          and engagement.
        </p>
        <p>
          This introductory course is designed to prepare new and inexperienced
          commentators to deliver both remote and live commentary for official
          korfball matches.
        </p>
        <p>
          The emphasis of the training will be to allow the participant to find
          their own commentary style and develop content that enhances the
          viewers’ experience of the match. The training will explore the skills
          to make commentating enjoyable and effective. It will also aim to make
          all participants feel eager and prepared to commentate on their first
          matches.
        </p>
        <Column>
          <Row>Training objectives</Row>
          <Row>
            <List>
              <ListItem>
                recognise the responsibilities that the commentator has to the
                viewer, the players, and the sport
              </ListItem>
              <ListItem>
                understand the key skills and structures used by effective
                commentators
              </ListItem>
              <ListItem>
                explore how to engage viewers and increase their enjoyment using
                your own style
              </ListItem>
              <ListItem>
                recognise that commentary is a skill/art and can be learned and
                improved
              </ListItem>
            </List>
          </Row>
          <Row>Format</Row>
          <Row>
            <List>
              <ListItem>
                course content and chat rooms are hosted on a Discord server
              </ListItem>
              <ListItem>
                2 x 2-hour interactive online video workshops (max 8 students)
              </ListItem>
              <ListItem>practice exercises with real video</ListItem>
              <ListItem>feedback sessions and interactive support</ListItem>
            </List>
          </Row>
        </Column>
      </MainSection>
      <TweetEmbedWrapper>
        <div style={{ width: "600px" }}>
          <TwitterVideoEmbed id={"1195801178896031744"} />
        </div>
      </TweetEmbedWrapper>
      <Row>
        Get in touch using the form below if you would like to found out more
        about how you can receive FREE training for you or your organisation.
      </Row>
      <ContactForm subject="Commentary training" />
      <Row>
        <Image
          src={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/commentary/commentary-at-ahoy.jpg`}
          alt="match summary"
          title="match summary"
        />
      </Row>
    </Container>
  );
};

export default CommentaryTraining;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  margin: 0 auto;
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.mainBackground};
  align-items: center;
  position: relative;
  font-size: 28px;
  line-height: 1.3;
  padding: 70px 5px 5px 5px;
`;

const MainImageContainer = styled.div`
  display: flex;
  position: relative;
  height: 700px;
  width: 100%;
  background-image: linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)),
    url(${(props) => props.backgroundImage});
`;

const MainSection = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 28px;
  padding-top: 10px;
`;

const Image = styled.img`
  display: flex;
  z-index: 0;
  width: 100%;
`;

const Row = styled.div`
  display: flex;
  z-index: 1000;
  padding: 5px 20px;
  width: 100%;
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
  z-index: 1000;
  padding: 20px;
`;

const HeaderText = styled.div`
  display: flex;
  flex-direction: column;
  position: absolute;
  top: 10px;
  left: 0;
  font-size: 52px;
  min-height: 50px;
  padding: 0 20px;
  line-height: 1.3;
  z-index: 1;
`;

const SmallerHeaderText = styled.div`
  display: flex;
  font-size: 38px;
`;

const SubHeaderText = styled.h1`
  font-size: 42px;
  min-height: 50px;
  padding: 0 20px;
  line-height: 1.3;
  position: absolute;
  bottom: 0;
  right: 0;
  z-index: 1;
`;

const List = styled.ul`
  display: flex;
  flex-direction: column;
  line-height: 1.5;
`;

const ListItem = styled.li``;

const TweetEmbedWrapper = styled.div`
  display: flex;
  margin: 0 auto;
`;
