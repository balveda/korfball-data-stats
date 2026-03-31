import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { Close } from "@styled-icons/material/Close";

import ManualCommentarySideMenu from "../ManualCommentarySideMenu";
import ManualCommentaryKeyboardCodes from "../ManualCommentaryKeyboardCodes";

const ManualCommentarySideDrawer = ({
  sideDrawerOpen,
  toggleSideDrawer,
  teams,
  handleSaveTeam,
  match,
  showFullScreen,
  commentaryData,
  handleChangeShowGenderIcons,
  playersSortObjects,
  currentPlayersSortObject,
  handleChangeCurrentPlayersSortObject,
  handleChangeShowTeamLogos,
  handleChangeShowColours,
}) => {
  return (
    <Container show={sideDrawerOpen}>
      <TopRow>
        <StyledLink to={"/"} style={{ textDecoration: "none" }}>
          korfball.io
        </StyledLink>
        <CloseIcon size={30} onClick={() => toggleSideDrawer(false)} />
      </TopRow>
      <Divider />
      <HeaderRow>
        {match && teams.length && `${teams[0].teamName} - ${teams[1].teamName}`}
      </HeaderRow>
      <Divider />
      <ManualCommentarySideMenu
        teams={teams}
        commentaryData={commentaryData}
        handleSaveTeam={handleSaveTeam}
        match={match}
        showFullScreen={showFullScreen}
        handleChangeShowGenderIcons={handleChangeShowGenderIcons}
        currentPlayersSortObject={currentPlayersSortObject}
        playersSortObjects={playersSortObjects}
        handleChangeCurrentPlayersSortObject={
          handleChangeCurrentPlayersSortObject
        }
        handleChangeShowTeamLogos={handleChangeShowTeamLogos}
        handleChangeShowColours={handleChangeShowColours}
      />
      <Divider />

      <ManualCommentaryKeyboardCodes />
    </Container>
  );
};

export default ManualCommentarySideDrawer;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  color: ${(props) => props.theme.commentary.colours.navTextColour};
  background-color: ${(props) => props.theme.commentary.colours.navBackground};
  position: absolute;
  top: 0;
  left: 0;
  width: 70%;
  width: 500px;
  z-index: 80000;
  transform: translateX(-100%);
  transition: transform 0.3s ease-out;
  transform: ${(props) => (props.show ? "translateX(0)" : "")};
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  padding: 15px 10px 5px 10px;
`;

const TopRow = styled.div`
  display: flex;
  width: 100%;
  padding: 5px;
`;

const Divider = styled.div`
  border-top: 1px solid ${(props) => props.theme.colours.whiteOpacity35};
  margin: 0px 10px;
`;

const HeaderRow = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
  padding: 5px 20px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
`;

const CloseIcon = styled(Close)`
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 100000;
  border-radius: 50%;
  cursor: pointer;
  width: 40px;
  height: 40px;
  opacity: 0.8;
  &:hover {
    opacity: 1;
  }
`;

const StyledLink = styled(Link)`
  color: ${(props) => props.theme.commentary.colours.mainTextColour};
`;
