import React, { useState } from "react";
import styled from "styled-components";

function emailIsValid(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

import { sanitize } from "../utils/formatText";

const ContactForm = ({ subject }) => {
  const submitMessage = (message, setErrorMessages, setMessageSubmitted) => {
    fetch(`${process.env.REACT_APP_SERVER_URL}/api/contactForm/submit`, {
      method: "put",
      body: JSON.stringify(message),
      headers: { "Content-Type": "application/json" },
    })
      .then((res) => res.json())
      .then((res) => {
        if (!res.saved) {
          setErrorMessages([
            {
              id: "server",
              text: "There was a problem saving your data to the server. Please try again or email info@korfball.io",
            },
          ]);
        } else {
          setMessageSubmitted(true);
        }
      })
      .catch(() => {
        setErrorMessages([
          {
            id: "server",
            text: "There was a problem saving your data to the server. Please try again or email info@korfball.io",
          },
        ]);
      });
  };

  const [errorMessages, setErrorMessages] = useState([]);
  const [messageSubmitted, setMessageSubmitted] = useState(false);

  const validateInputs = ({ name, email, message }) => {
    const newErrors = [];
    if (name.value.length < 2) {
      newErrors.push({
        id: "name",
        text: "- name must be at least 2 characters",
      });
    }
    if (!emailIsValid(email.value)) {
      newErrors.push({
        id: "email",
        text: "- email address must be valid",
      });
    }
    if (message.value.length < 5) {
      newErrors.push({
        id: "message-too-short",
        text: "- message must be at least 5 characters",
      });
    }
    if (message.value.length > 800) {
      newErrors.push({
        id: "message-too-long",
        text: "- message should be less than 800 characters",
      });
    }
    if (newErrors.length) {
      setErrorMessages(newErrors);
    } else {
      setErrorMessages([]);
      submitMessage(
        {
          name: sanitize(name.value),
          email: sanitize(email.value),
          message: sanitize(message.value),
          subject: subject,
        },
        setErrorMessages,
        setMessageSubmitted
      );
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const { name, email, message } = e.target;
    validateInputs({ name, email, message });
  };

  return (
    <Container>
      {messageSubmitted ? (
        <SuccessMessage>Your message has been submitted</SuccessMessage>
      ) : (
        <Form onSubmit={handleSubmit}>
          {errorMessages.length > 0 && (
            <>
              <Errors>
                <ErrorHeaderText>
                  Please correct the following errors:
                </ErrorHeaderText>
                {errorMessages.map((errorMessage) => {
                  return (
                    <ErrorMessage key={errorMessage.id}>
                      {errorMessage.text}
                    </ErrorMessage>
                  );
                })}
              </Errors>
            </>
          )}
          <FormGroup>
            <Label htmlFor="name">Name</Label>
            <Input type="text" name="name" />
          </FormGroup>
          <FormGroup>
            <Label htmlFor="email">Email address</Label>
            <Input type="email" name="email" />
          </FormGroup>
          <FormGroup>
            <Label htmlFor="message">Message</Label>
            <TextArea rows="5" name="message" />
          </FormGroup>
          <SubmitButton type="submit">Submit</SubmitButton>
        </Form>
      )}
    </Container>
  );
};

export default ContactForm;

const Container = styled.div`
  display: flex;
  width: 100%;
`;

const Form = styled.form`
  margin: 20px auto 10px auto;
  padding: 5px;
  display: flex;
  flex-direction: column;
  max-width: 600px;
  width: 90%;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  border-radius: 5px;
  @media (min-width: 1000px) {
    width: 50%;
  }
`;

const SuccessMessage = styled.h2`
  margin: 20px auto 20px auto;
`;

const Errors = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin: 10px 5px;
`;

const ErrorHeaderText = styled.h3`
  margin-bottom: 5px;
`;

const ErrorMessage = styled.li`
  display: flex;
  flex-direction: row;
  width: 100%;
  margin: 5px 0;
`;

const SubmitButton = styled.button`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
  text-decoration: none;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.buttonBackground};
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
  justify-content: center;
  padding: 5px;
  font-size: 30px;
`;

const FormGroup = styled.div`
  display: flex;
  margin: 10px 5px;
`;

const Input = styled.input`
  width: 100%;
  outline: none;
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.mainBackground};
  border: 1px solid gray;
  padding: 3px;
  border-radius: 2px;
  &:focus {
    border: 1px solid ${(props) => props.theme.colours.mainSection};
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  border-radius: 2px;
  color: ${(props) => props.theme.colours.mainColour};
  outline: none;
  background-color: ${(props) => props.theme.colours.mainBackground};
  &:focus {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  }
`;

const Label = styled.label`
  width: 200px;
`;
