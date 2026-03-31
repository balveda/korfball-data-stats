import React, { useState } from "react";
import styled from "styled-components";

import CustomScrollContainer from "./common/CustomScrollContainer";

// import { navigationTypes } from "../utils/getNavigationTypes";
import { matchKeyboardCodes } from "./../data/matchKeyboardCodes";

const rows = [
  ["Esc", "⌫", "Del", "←", "→", "↑", "↓"],
  ["1", "2", "3", "4", "5"],
  ["Tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'"],
  ["Z", "X", "C", "V", "B", "N", "M", ",", ".", "/"],
];

const rowOffsets = [1, 2, 1.01, 4, 5];

matchKeyboardCodes.map((k, index) => {
  if (!k.keyCommand && k.alias && k.tutorialDomain) {
    k.uniqueKey = k.alias + index;
  } else {
    k.uniqueKey = k.keyCommand + index;
  }
  // if (["INCREASE_SKIP_STEP", "DECREASE_SKIP_STEP"].includes(k.keyCommand)) {
  //   k.description += ` [${navigationTypes
  //     .filter((t) => t.values)
  //     .map((t) => {
  //       return t.values ? `${t.values[1]}s` : t.type;
  //     })}]`;
  // }
  // if (["SLOW_DOWN", "SPEED_UP"].includes(k.keyCommand)) {
  //   k.description += ` [0.25, 0.5, 1, 2x]`;
  // }
  if (["CREATE_MODAL_OBJECT", "TOGGLE_SHOW_ELEMENT"].includes(k.keyCommand)) {
    k.uniqueKey = k.keyCommand + k.payload;
  }
  if (["CANCEL_UI_COMPONENTS"].includes(k.keyCommand)) {
    k.uniqueKey = k.keyCommand + k.tutorialDomain + index;
  }
  if (["SKIP_FORWARD_BY_NAV_TYPE"].includes(k.keyCommand)) {
    k.uniqueKey = k.keyCommand + k.keyShortcutLabel + index;
  }
  return k;
});

const uniqueCommands = matchKeyboardCodes.reduce((acc, val) => {
  if (val.uniqueKey && !acc.find((a) => a.uniqueKey === val.uniqueKey)) {
    acc.push({
      uniqueKey: val.uniqueKey,
      tutorialDomain: val.tutorialDomain,
    });
  }
  return acc;
}, []);

const KeyboardLayout = () => {
  const [currentKeyDown, setCurrentKeyDown] = useState();
  const [currentControlTab, setCurrentControlTab] = useState("videoState");

  const handleKeyClick = (letter) => {
    const keyObject = matchKeyboardCodes.find(
      (k) =>
        k.keyShortcutLabel &&
        k.keyShortcutLabel.toLowerCase() === letter.toLowerCase()
    );

    setCurrentKeyDown(keyObject);
    if (keyObject && keyObject.code !== "Escape") {
      setCurrentControlTab(keyObject.tutorialDomain);
    }
  };

  const getColorFromDomain = (domain, letter) => {
    if (letter === "Esc") {
      return "";
    }
    switch (domain) {
      case "videoState":
        return "#A7F3D0";
      case "uiState":
        return "#BFDBFE";
      case "wizzardInput":
        return "#FECACA";
      default:
        return "";
    }
  };

  return (
    <Container>
      <CustomScrollContainer>
        <InnerContainer>
          <MessageWrapper>
            <Message>{`${
              currentKeyDown
                ? `${currentKeyDown.keyShortcutLabel}: `
                : "Click on key to see function"
            }${currentKeyDown ? currentKeyDown.description : ""}`}</Message>
          </MessageWrapper>
          {rowOffsets.map((offset, index) => {
            return (
              <KeysRow key={offset} marginLeft={offset}>
                {rows[index].map((letter, i) => {
                  const keyObject = matchKeyboardCodes.find(
                    (k) =>
                      k.keyShortcutLabel &&
                      k.keyShortcutLabel.toLowerCase() === letter.toLowerCase()
                  );
                  let color = "";
                  if (keyObject) {
                    color = getColorFromDomain(
                      keyObject.tutorialDomain,
                      letter
                    );
                  }
                  return (
                    <KeyWrapper
                      key={`${letter}-${i}`}
                      active={
                        currentKeyDown &&
                        currentKeyDown.keyShortcutLabel.toLowerCase() === letter
                      }
                      onClick={() => handleKeyClick(letter)}
                      clickable={!!keyObject}
                      right={letter === "⌫"}
                      color={color}
                    >
                      <Key
                        color={color}
                        active={
                          currentKeyDown &&
                          currentKeyDown.keyShortcutLabel.toLowerCase() ===
                            letter
                        }
                      >
                        {letter}
                      </Key>
                      {["F", "J"].includes(letter) && (
                        <KeyDimpleWrapper>
                          <KeyDimple />
                        </KeyDimpleWrapper>
                      )}
                    </KeyWrapper>
                  );
                })}
              </KeysRow>
            );
          })}
          <SpaceBarWrapper onClick={() => handleKeyClick("space")}>
            <SpaceBar color="#A7F3D0">space</SpaceBar>
          </SpaceBarWrapper>
          <DomainTabHeader>
            <DomainButton
              color="transparent"
              textColor="white"
              onClick={() => setCurrentControlTab(null)}
              active={!currentControlTab}
            >
              All controls
            </DomainButton>
            <DomainButton
              color="#A7F3D0"
              onClick={() => setCurrentControlTab("videoState")}
              active={currentControlTab === "videoState"}
            >
              Video controls
            </DomainButton>
            <DomainButton
              color="#BFDBFE"
              onClick={() => setCurrentControlTab("uiState")}
              active={currentControlTab === "uiState"}
            >
              Show/hide elements
            </DomainButton>
            <DomainButton
              color="#FECACA"
              onClick={() => setCurrentControlTab("wizzardInput")}
              active={currentControlTab === "wizzardInput"}
            >
              Input controls
            </DomainButton>
          </DomainTabHeader>

          <DomainContent>
            {uniqueCommands
              .filter(
                (k) =>
                  ((!currentControlTab &&
                    k.uniqueKey !== "CANCEL_UI_COMPONENTSwizzardInput") ||
                    k.tutorialDomain === currentControlTab) &&
                  k.tutorialDomain &&
                  matchKeyboardCodes.filter(
                    (key) => key.uniqueKey === k.uniqueKey
                  )
              )
              .sort((a, b) => a.tutorialDomain.localeCompare(b.tutorialDomain))
              .map((commandObject, i) => {
                const keyObjects = matchKeyboardCodes.filter(
                  (k) => k.uniqueKey === commandObject.uniqueKey
                );
                return (
                  <ContentRow key={`${commandObject.uniqueKey}${i}`}>
                    <KeysRow>
                      {keyObjects.map((keyObject, index) => {
                        return (
                          <>
                            <KeyWrapper clickable={true}>
                              <Key
                                color={getColorFromDomain(
                                  commandObject.tutorialDomain,
                                  keyObject.keyShortcutLabel
                                )}
                              >
                                {keyObject.keyShortcutLabel}
                              </Key>
                            </KeyWrapper>
                            {index < keyObjects.length - 1 && (
                              <KeyDescription> or</KeyDescription>
                            )}
                          </>
                        );
                      })}
                    </KeysRow>
                    <KeyDescription>
                      {keyObjects.length > 0 && keyObjects[0].description}
                    </KeyDescription>
                  </ContentRow>
                );
              })}
          </DomainContent>
        </InnerContainer>
      </CustomScrollContainer>
    </Container>
  );
};

export default KeyboardLayout;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 18px;
  background-color: ${(props) => props.theme.colours.modalContainerBackground};
  padding: 0.5em;
  color: black;
  width: 50vw;
  height: 75vh;
`;

const InnerContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
`;

const DomainTabHeader = styled.div`
  display: flex;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  padding: 0.5em;
  margin-top: 1em;
`;

const DomainButton = styled.div`
  display: flex;
  border-radius: 0.5em;
  justify-content: center;
  align-items: center;
  border: 1px solid lightgray;
  background-color: ${(props) => props.color};
  color: ${(props) => (props.textColor ? props.textColor : null)};
  padding: 0.3em;
  margin: 0 1em 0.2em 0;
  cursor: ${(props) => (props.active ? "default" : "pointer")};
  opacity: ${(props) => (props.active ? 1 : 0.4)};
  &:hover {
    opacity: ${(props) => (props.active ? 0.8 : 0.7)};
  }
`;

const DomainContent = styled.div`
  display: flex;
  flex-direction: column;
`;

const ContentRow = styled.div`
  display: flex;
  align-items: center;
`;

const KeysRow = styled.div`
  display: flex;
  align-items: center;
  margin-left: ${(props) => props.marginLeft}em;
  padding: 0.2em;
`;

const KeyWrapper = styled.div`
  display: flex;
  border: 0.2em solid ${(props) => (props.active ? "white" : "transparent")};
  margin: 0.1em;
  margin-left: ${(props) => (props.right ? "auto" : "0.1em")};
  border-radius: 0.5em;
  opacity: ${(props) => (props.clickable ? 1 : 0.3)};
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  position: relative;
  background-color: ${(props) => (props.active ? props.color : "")};
`;

const Key = styled.div`
  display: flex;
  width: 2.7em;
  height: 2.7em;
  border-radius: ${(props) => (props.active ? 0 : "0.5em")};
  justify-content: center;
  align-items: center;
  border: ${(props) => (props.active ? null : "1px solid lightgray")};
  background: ${(props) => props.color};
  color: ${(props) => (props.color ? "black" : "lightgray")};
`;

const KeyDescription = styled.div`
  display: flex;
  margin-left: 0.3em;
  margin-right: 0.3em;
  color: white;
`;

const KeyDimpleWrapper = styled.div`
  display: flex;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
`;

const KeyDimple = styled.div`
  display: flex;
  margin: auto auto 0.4em auto;
  width: 1.3em;
  height: 0.3em;
  background-color: gray;
  position: relative;
  opacity: 0.5;
  border-radius: 1em;
`;

const MessageWrapper = styled.div`
  display: flex;
  border: 1px solid lightgray;
  border-radius: 0.5em;
  padding: 0.5em;
  width: 40em;
  height: 3em;
  margin: auto auto 0.2em auto;
  color: white;
`;

const Message = styled.div`
  display: flex;
  margin: auto;
`;

const SpaceBarWrapper = styled.div`
  display: flex;
  border: 0.1em solid ${(props) => (props.active ? "black" : "transparent")};
  margin: 0.1em;
  border-radius: 0.5em;
  opacity: 1;
  cursor: pointer;
  margin-left: auto;
  margin-right: auto;
`;

const SpaceBar = styled.div`
  display: flex;
  width: 20em;
  height: 2.8em;
  border-radius: 0.5em;
  justify-content: center;
  align-items: center;
  border: 1px solid lightgray;
  background-color: ${(props) => props.color};
`;
