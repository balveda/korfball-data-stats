import React, { useState, useEffect } from "react";
import styled from "styled-components";

import CustomIcon from "./common/CustomIcon";

const ProununciationPanel = ({ playerName, country }) => {
  const [terms, setTerms] = useState([]);
  useEffect(() => {
    const names = playerName.split(" ");
    setTerms([
      ...names.map((term, index) => {
        return {
          term,
          included: index === names.length - 1 ? true : false,
        };
      }),
      { term: country, included: false },
    ]);
  }, [playerName, country]);

  const handleToggleTerm = ({ word, newIncluded }) => {
    setTerms((state) => {
      return state.map((s) => {
        s.included = word === s.term ? newIncluded : s.included;
        return s;
      });
    });
  };

  const searchString = `how+to+pronounce+${terms
    .filter((t) => t.included)
    .map((t) => t.term)
    .join("+")
    .trim()}`;

  return (
    <Container>
      <Row>
        {terms.map((term, i) => {
          return (
            <MetaButton
              key={`${term.term}${i}`}
              active={term.included}
              onClick={() =>
                handleToggleTerm({
                  word: term.term,
                  newIncluded: !term.included,
                })
              }
            >
              <ButtonText>{term.term}</ButtonText>
            </MetaButton>
          );
        })}
      </Row>
      <Row>
        <ExternalLink
          href={`https://www.google.com/search?q=${searchString.replace(
            " ",
            "+"
          )}`}
          target="_blank"
        >
          {searchString.replaceAll("+", " ")}
        </ExternalLink>
        <CustomIcon iconType="launchIcon" size={18} />
      </Row>
    </Container>
  );
};

export default ProununciationPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 5px;
`;

const Row = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  text-decoration: none;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.buttonBorderActive};
    opacity: ${(props) => (props.active ? 1 : 0.8)};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
  padding: 0 3px;
  opacity: ${(props) => (props.active ? 1 : 0.7)};
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  border: ${(props) =>
    props.active
      ? `1px solid ${props.theme.commentary.colours.buttonBorderActive}`
      : `1px solid ${props.theme.commentary.colours.buttonBorderInactive}`};
  user-select: none;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin: 2px;
  width: ${(props) => (props.width ? props.width : null)};
`;

const ExternalLink = styled.a`
  display: flex;
  align-items: center;
  margin: 3px 5px 3px 0;
  color: ${(props) => props.theme.commentary.colours.mainTextColour};
`;
