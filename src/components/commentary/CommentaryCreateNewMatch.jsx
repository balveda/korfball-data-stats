import React, { useState } from "react";
import styled from "styled-components";

import { KeyboardArrowUp } from "@styled-icons/material/KeyboardArrowUp";
import { TableRows } from "@styled-icons/material/TableRows";

import CreateCommentaryMatchFromPasteData from "./CreateCommentaryMatchFromPasteData";
import CommentaryCreateMatchFromCompetition from "./CommentaryCreateMatchFromCompetition";
import SpriteIcon from "../common/SpriteIcon";

const CommentaryCreateNewMatch = ({ user }) => {
  const [sections, setSections] = useState([
    {
      sectionId: "createKL1",
      open: true,
      title: "Create Korfbal League match",
    },
    {
      sectionId: "pasteData",
      open: true,
      title: "Create commentary match from data",
    },
  ]);

  const handleSetSections = (sectionId) => {
    setSections([
      ...sections.map((section) => {
        return {
          ...section,
          open: section.sectionId === sectionId ? !section.open : section.open,
        };
      }),
    ]);
  };
  const showCreateKL1Section = sections.reduce((acc, val) => {
    return !acc && val.sectionId === "createKL1" && val.open ? true : acc;
  }, false);
  const showPasteDataSection = sections.reduce((acc, val) => {
    return !acc && val.sectionId === "pasteData" && val.open ? true : acc;
  }, false);

  return (
    <Container>
      <HeaderRow>
        <SpriteIcon iconName="KLLogo" height={35} />
        <HeaderText>{sections[0].title}</HeaderText>
        {showCreateKL1Section ? (
          <ExpandIcon onClick={() => handleSetSections("createKL1")} />
        ) : (
          <ContractIcon onClick={() => handleSetSections("createKL1")} />
        )}
      </HeaderRow>
      {showCreateKL1Section && (
        <CommentaryCreateMatchFromCompetition competitionName="KL1" />
      )}
      <HeaderRow>
        <DataIcon />
        <HeaderText>{sections[1].title}</HeaderText>
        {showPasteDataSection ? (
          <ExpandIcon onClick={() => handleSetSections("pasteData")} />
        ) : (
          <ContractIcon onClick={() => handleSetSections("pasteData")} />
        )}
      </HeaderRow>
      {showPasteDataSection && (
        <CreateCommentaryMatchFromPasteData dbUser={user} />
      )}
    </Container>
  );
};

export default CommentaryCreateNewMatch;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  color: ${(props) => props.theme.commentary.colours.mainTextColour};
  background-color: ${(props) => props.theme.commentary.colours.mainBackground};
  padding: 10px 0 5px 0;
  align-items: center;
  height: 100%;
`;

const HeaderRow = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  border-bottom: 1px solid
    ${(props) => props.theme.commentary.colours.modalBorderStripe};
`;

const HeaderText = styled.div`
  margin-top: 5px;
  display: flex;
  font-size: 18px;
  width: 80%;
  margin: 10px 0;
  text-transform: uppercase;
  margin-left: 10px;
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

const DataIcon = styled(TableRows)`
  cursor: pointer;
  align-item: left;
  margin-right: 7px;
  width: 32px;
  height: 32px;
`;
