import React, { useState } from "react";
import styled from "styled-components";

import { KeyboardArrowUp as LessIcon } from "@styled-icons/material/KeyboardArrowUp";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";

import LiveCaptureMatchesList from "./LiveCaptureMatchesList";
import LiveCaptureCreateMatch from "./LiveCaptureCreateMatch";

import IconWrapper from "../../components/common/IconWrapper";

import useLiveCaptureLocalData from "../../hooks/liveCapture/useLiveCaptureLocalData";

const LiveCaptureHome = () => {
  const { localData, dispatchLocalData, localDataStored } =
    useLiveCaptureLocalData();

  const [sections, setSections] = useState([
    { sectionId: "matches", active: true },
    { sectionId: "create", active: true },
  ]);

  const handleSectionClick = (sectionId) => {
    setSections((state) => {
      return [
        ...state.map((s) => {
          return {
            ...s,
            active: s.sectionId === sectionId ? !s.active : s.active,
          };
        }),
      ];
    });
  };

  const showSection = (sectionId) => {
    switch (sectionId) {
      case "matches":
        if (!localData.matches || localData.matches.length === 0) {
          return false;
        }
        break;
      default:
    }
    return sections.find((s) => s.sectionId === sectionId && s.active);
  };

  return (
    <Container>
      <Section>
        <LiveCaptureCreateMatch
          localDataStored={localDataStored}
          dispatchLocalData={dispatchLocalData}
        />
      </Section>
      <Section active={showSection("matches")}>
        <SectionHeader>
          <SectionTitle>My saved matches</SectionTitle>
          <MoreLessIconWrapper
            size={22}
            onClick={() => handleSectionClick("matches")}
          >
            {showSection("matches") ? <LessIcon /> : <MoreIcon />}
          </MoreLessIconWrapper>
        </SectionHeader>
        {showSection("matches") && (
          <LiveCaptureMatchesList localData={localData} />
        )}
      </Section>
    </Container>
  );
};

export default LiveCaptureHome;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 14px;
  width: 100%;
  max-width: 80vw;
  margin-left: 30px;
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.mainBackground};
  height: 100vh;
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: ${(props) => props.theme.colours.mainAccentBackground};
  border-radius: 5px;
  padding: 5px 0 0 0;
  box-shadow: 0 2px 3px 0 hsla(0, 0%, 0%, 0.3);
  margin-bottom: 20px;
  width: 100%;
`;

const SectionHeader = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 5px;
  justify-content: center;
  align-items: center;
  @media (${(props) => props.theme.device.laptop}) {
    flex-direction: row;
  }
  position: relative;
`;

const SectionTitle = styled.div`
  display: flex;
  text-align: center;
  font-size: ${(props) => (props.makeSmaller ? "20px" : "26px")};
  font-weight: 600;
  user-select: none;
  padding: 5px 5px 10px 5px;
  color: ${(props) => props.theme.colours.mainColour};
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
`;

const MoreLessIconWrapper = styled(IconWrapper)`
  position: absolute;
  top: 10px;
  right: 0;
`;
