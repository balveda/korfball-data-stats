import React from "react";
import styled from "styled-components";

import ContactForm from "../components/ContactForm";

const Contact = () => {
  return (
    <Container>
      <HeaderText>Contact</HeaderText>
      <Text>
        Please get in touch if you would like to know more about how this web
        app works or if you are passionate about korfball statistics and data
        analysis.
      </Text>
      <Text>Use the form below or email info@korfball.io.</Text>
      <ContactForm subject="From contact form" />
    </Container>
  );
};

export default Contact;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: auto;
  min-height: calc(100vh - 40px);
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.mainBackground};
  padding: 70px 10px 5px 10px;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  align-items: center;
  line-height: 1.2;
`;

const HeaderText = styled.h2`
  display: flex;
  margin: 5px;
`;

const Text = styled.p`
  margin-top: 30px;
  display: flex;
  font-size: 18px;
  margin: 5px;
  text-align: left;
  width: 100%;
`;
