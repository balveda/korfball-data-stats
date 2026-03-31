import React, { useState } from "react";
import styled from "styled-components";

import { Help } from "@styled-icons/material/Help";
import { KeyboardArrowUp } from "@styled-icons/material/KeyboardArrowUp";
import { Keyboard } from "@styled-icons/material/Keyboard";
import { Menu } from "@styled-icons/material/Menu";
import { Fullscreen } from "@styled-icons/material/Fullscreen";
import { CloseFullscreen } from "@styled-icons/material/CloseFullscreen";
import { List } from "@styled-icons/material/List";
import { Refresh } from "@styled-icons/material/Refresh";
import { SignalWifiStatusbar4Bar } from "@styled-icons/material/SignalWifiStatusbar4Bar";
import { SignalWifiStatusbarConnectedNoInternet4 } from "@styled-icons/material/SignalWifiStatusbarConnectedNoInternet4";
import { SignalWifiStatusbarNull } from "@styled-icons/material/SignalWifiStatusbarNull";
import { FormatListBulleted } from "@styled-icons/material/FormatListBulleted";
import { FeaturedPlayList } from "@styled-icons/material/FeaturedPlayList";
import { Cameraswitch } from "@styled-icons/material/Cameraswitch";
import { Logout } from "@styled-icons/material/Logout";
import { Edit } from "@styled-icons/material/Edit";
import { Collections } from "@styled-icons/material/Collections";
import { Api } from "@styled-icons/material/Api";
import { ChangeCircle } from "@styled-icons/material/ChangeCircle";
import { Info } from "@styled-icons/material/Info";

import CommentaryKeyboardCodes from "./CommentaryKeyboardCodes";
import { commentaryControls } from "../../data/commentaryControls";

const rawSections = [
  {
    sectionId: "api",
    matchTypes: ["wkImport"],
    title: "Getting data from the worldkorfball api",
    open: true,
    content: [
      "This app can update from the worldkorfball api. The normal delay from the action to when the data comes through is about 10 seconds.",
    ],
  },
  // {
  //   sectionId: "manualInput",
  //   matchTypes: ["manual"],
  //   title: "How to do manual input practitioning",
  //   open: true,
  //   hideInHelp: true,
  //   content: [
  //     "Good for you dude! Fucking out there doing commentary matches in foreign countries.",
  //   ],
  // },
  {
    sectionId: "controls",
    matchTypes: ["manual", "wkImport"],
    title: "Controls",
    open: true,
  },
  {
    sectionId: "keyboardCodes",
    matchTypes: ["manual", "wkImport"],
    title: "Keyboard controls",
    open: true,
  },
];

const CommentaryHelp = ({ matchType }) => {
  const showApiFunctions = matchType === "wkImport";
  const [sections, setSections] = useState(
    rawSections.filter((s) => s.matchTypes.includes(matchType))
  );
  const handleSetSections = (sectionId) => {
    setSections((state) => [
      ...state.map((s) => {
        if (s.sectionId === sectionId) {
          return { ...s, open: !s.open };
        } else {
          return s;
        }
      }),
    ]);
  };
  return (
    <Container>
      <HeaderRow>
        <HeaderHelpIcon />
        <Title>Help using this korfball.io commentary app</Title>
      </HeaderRow>
      {sections.map((section) => {
        return (
          <Section key={section.sectionId}>
            <SectionHeader>
              {section.sectionId === "keyboardCodes" && <KeyboardIcon />}
              {section.sectionId === "controls" && <ControlsIcon />}
              <HeaderText>{section.title}</HeaderText>

              {section.open ? (
                <ExpandIcon
                  onClick={() => handleSetSections(section.sectionId)}
                />
              ) : (
                <ContractIcon
                  onClick={() => handleSetSections(section.sectionId)}
                />
              )}
            </SectionHeader>
            {section.open && (
              <>
                {section.sectionId === "keyboardCodes" && (
                  <CommentaryKeyboardCodes
                    showApiFunctions={showApiFunctions}
                    hideHeader={true}
                  />
                )}
                {section.sectionId === "controls" &&
                  commentaryControls
                    .filter((c) => !c.hideInHelp)
                    .filter((c) =>
                      c.matchType ? c.matchType === matchType : true
                    )
                    .map((controlObject, index) => {
                      return (
                        <SectionRow
                          stripe={index % 2 === 0}
                          indent={!!controlObject.parent}
                          key={controlObject.controlId}
                        >
                          {controlObject.controlId === "menu" && <MenuIcon />}
                          {controlObject.controlId === "help" && <HelpIcon />}
                          {controlObject.controlId === "data" && <ListIcon />}
                          {controlObject.controlId === "changeAttack" && (
                            <ChangeAttackTeamIcon />
                          )}

                          {controlObject.controlId === "refresh" && (
                            <RefreshIcon />
                          )}
                          {controlObject.controlId === "statusGood" && (
                            <StatusGoodIcon />
                          )}
                          {controlObject.controlId === "statusBad" && (
                            <StatusBadIcon />
                          )}
                          {controlObject.controlId === "statusPending" && (
                            <StatusEmptyIcon />
                          )}
                          {controlObject.controlId === "switch" && (
                            <SwitchIcon />
                          )}
                          {controlObject.controlId === "cardsView" && (
                            <CardViewIcon />
                          )}
                          {controlObject.controlId === "empty" && (
                            <StatusEmptyIcon />
                          )}
                          {controlObject.controlId === "info" && <InfoIcon />}
                          {(controlObject.controlId === "good" ||
                            controlObject.controlId === "updating") && (
                            <StatusGoodIcon />
                          )}
                          {controlObject.controlId === "bad" && (
                            <StatusBadIcon />
                          )}
                          {controlObject.controlId === "listView" && (
                            <ListViewIcon />
                          )}
                          {controlObject.controlId === "fullScreen" && (
                            <FullScreenIcon />
                          )}
                          {controlObject.controlId === "closeFullScreen" && (
                            <CloseFullScreenIcon />
                          )}
                          {controlObject.objectId === "api" && <ApiIcon />}
                          {controlObject.controlId === "inputMode" && (
                            <SetInputIcon />
                          )}
                          {controlObject.controlId === "subIn" && <SubInIcon />}
                          {controlObject.controlId === "subOut" && (
                            <SubOutIcon />
                          )}
                          {controlObject.controlId === "editName" && (
                            <EditIcon />
                          )}
                          {controlObject.helpHeaderText && (
                            <ControlText>
                              {controlObject.helpHeaderText}
                            </ControlText>
                          )}
                        </SectionRow>
                      );
                    })}
                {section.content &&
                  section.content.map((content, index) => {
                    return <SectionRow key={index}>{content}</SectionRow>;
                  })}
              </>
            )}
          </Section>
        );
      })}
    </Container>
  );
};

export default CommentaryHelp;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const HeaderRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 0;
  padding: 2px 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text3}px;
  border-bottom: 1px solid
    ${(props) => props.theme.commentary.colours.modalDivider};
`;

const Title = styled.div`
  display: flex;
`;

const HeaderHelpIcon = styled(Help)`
  align-item: left;
  margin: 10px;
  width: ${(props) => props.theme.commentary.fontSizes.text1}px;
  height: ${(props) => props.theme.commentary.fontSizes.text1}px;
  opacity: 1;
`;

const Section = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
  padding: 10px;
`;

const SectionHeader = styled.div`
  display: flex;
  width: 100%;
  flex-direction: row;
  padding: 5px;
  border-bottom: 1px solid
    ${(props) => props.theme.commentary.colours.modalDivider};
  font-size: ${(props) => props.theme.commentary.fontSizes.text5}px;
`;

const HeaderText = styled.div`
  display: flex;
  width: 500px;
`;

const ControlText = styled.div`
  display: flex;
  margin-right: 12px;
`;

const SectionRow = styled.div`
  display: flex;
  width: 100%;
  flex-direction: row;
  align-items: center;
  padding: 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  line-height: 1.7;
  background-color: ${(props) =>
    props.stripe ? props.theme.commentary.colours.modalBackgroundStripe : null};
  padding-left: ${(props) => (props.indent ? "50px" : null)};
`;

const ExpandIcon = styled(KeyboardArrowUp)`
  display: flex;
  align-item: left;
  margin: 0 10px 0 auto;
  width: 38px;
  height: 38px;
  opacity: 1;
  cursor: pointer;
`;

const ContractIcon = styled(KeyboardArrowUp)`
  cursor: pointer;
  transform: rotate(180deg);
  align-item: left;
  margin: 0 10px 0 auto;
  width: 38px;
  height: 38px;
  opacity: 1;
`;

const KeyboardIcon = styled(Keyboard)`
  align-item: left;
  width: 40px;
  height: 40px;
  margin-right: 10px;
`;

const ApiIcon = styled(Api)`
  align-item: left;
  width: 40px;
  height: 40px;
  margin-right: 10px;
`;

const ControlsIcon = styled(Collections)`
  align-item: left;
  width: 40px;
  height: 40px;
  margin-right: 10px;
`;

const ListIcon = styled(List)`
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const InfoIcon = styled(Info)`
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const RefreshIcon = styled(Refresh)`
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const HelpIcon = styled(Help)`
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const FullScreenIcon = styled(Fullscreen)`
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const CloseFullScreenIcon = styled(CloseFullscreen)`
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const StatusGoodIcon = styled(SignalWifiStatusbar4Bar)`
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const StatusEmptyIcon = styled(SignalWifiStatusbarNull)`
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const StatusBadIcon = styled(SignalWifiStatusbarConnectedNoInternet4)`
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const SwitchIcon = styled(Cameraswitch)`
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const SetInputIcon = styled(Edit)`
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const MenuIcon = styled(Menu)`
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const SubOutIcon = styled(Logout)`
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const SubInIcon = styled(Logout)`
  transform: rotate(180deg);
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const EditIcon = styled(Edit)`
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const ListViewIcon = styled(FormatListBulleted)`
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const CardViewIcon = styled(FeaturedPlayList)`
  margin: 0 5px 5px 0;
  width: 28px;
  height: 28px;
`;

const ChangeAttackTeamIcon = styled(ChangeCircle)`
  margin: 0 5px 5px 0;
  width: 34px;
  height: 34px;
`;
