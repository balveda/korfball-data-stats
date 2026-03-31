import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { Close } from "@styled-icons/material/Close";

import CommentaryMenu from "../CommentaryMenu";
import CommentaryLinks from "../CommentaryLinks";
import CommentaryKeyboardCodes from "../CommentaryKeyboardCodes";
import SpriteIcon from "components/common/SpriteIcon";

import { formatDateTimeShort } from "utils/formatText";

const CommentarySideDrawer = ({
  sideDrawerOpen,
  toggleSideDrawer,
  handleSwitchTeamSidesClick,
  teams,
  commentaryStatus,
  handleSetAutoUpdateInterval,
  autoUpdateInterval,
  handleSaveTeam,
  match,
  showLinks,
  actions,
  players,
  showFullScreen,
  dispatchTeams,
  commentaryData,
  dispatchCommentaryData,
  statusText,
  handleChangeShowGenderIcons,
  playersSortObjects,
  currentPlayersSortObject,
  handleChangeCurrentPlayersSortObject,
  handleChangeShowTeamLogos,
  handleChangeShowColours,
  wkData,
  taggedMatchId,
  handleShowNotifications,
}) => {
  const competition = wkData
    ? wkData.competitions.find(
        (c) => c.competitionId === wkData.match.competitionId
      )
    : null;
  const showApiFunctions = true;
  return (
    <Container show={sideDrawerOpen}>
      <TopRow>
        <StyledLink to={"/"} style={{ textDecoration: "none" }}>
          korfball.io
        </StyledLink>
        <CloseIcon size={30} onClick={() => toggleSideDrawer(false)} />
      </TopRow>
      <Divider />
      <MatchName>
        {match && teams.length && `${teams[0].teamName} - ${teams[1].teamName}`}
      </MatchName>
      {wkData && competition && (
        <>
          <HeaderRowSmall
            to={`/competition/${competition.competitionId}`}
            style={{ textDecoration: "none" }}
          >
            {competition.leagueId === "wk" && (
              <SpriteIcon iconName="IKFLogo" height={16} />
            )}
            <CompetitionName>{competition.competitionName}</CompetitionName>
          </HeaderRowSmall>
          <DateDiv>{formatDateTimeShort(wkData.match.date)}</DateDiv>
        </>
      )}
      <Divider />

      <CommentaryMenu
        showApiFunctions={showApiFunctions}
        handleSwitchTeamSidesClick={handleSwitchTeamSidesClick}
        teams={teams}
        dispatchTeams={dispatchTeams}
        commentaryStatus={commentaryStatus}
        handleSetAutoUpdateInterval={handleSetAutoUpdateInterval}
        autoUpdateInterval={autoUpdateInterval}
        commentaryData={commentaryData}
        dispatchCommentaryData={dispatchCommentaryData}
        handleSaveTeam={handleSaveTeam}
        match={match}
        showLinks={showLinks}
        actions={actions}
        players={players}
        showFullScreen={showFullScreen}
        statusText={statusText}
        handleChangeShowGenderIcons={handleChangeShowGenderIcons}
        currentPlayersSortObject={currentPlayersSortObject}
        playersSortObjects={playersSortObjects}
        handleChangeCurrentPlayersSortObject={
          handleChangeCurrentPlayersSortObject
        }
        handleChangeShowTeamLogos={handleChangeShowTeamLogos}
        handleChangeShowColours={handleChangeShowColours}
        handleShowNotifications={handleShowNotifications}
      />
      <Divider />
      {match && <CommentaryLinks match={match} taggedMatchId={taggedMatchId} />}
      <Divider />
      <CommentaryKeyboardCodes showApiFunctions={showApiFunctions} />
    </Container>
  );
};

export default CommentarySideDrawer;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  color: ${(props) => props.theme.commentary.colours.navTextColour};
  background-color: ${(props) => props.theme.commentary.colours.navBackground};
  position: absolute;
  top: 0;
  left: 0;
  width: 70%;
  width: 400px;
  z-index: 80000;
  transform: translateX(-100%);
  transition: transform 0.3s ease-out;
  transform: ${(props) => (props.show ? "translateX(0)" : "")};
  font-size: ${(props) => props.theme.commentary.fontSizes.text5}px;
  padding: 15px 10px 5px 10px;
  @media (${(props) => props.theme.device.tablet}) {
    width: 500px;
  }
`;

const TopRow = styled.div`
  display: flex;
  width: 100%;
  padding: 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text4}px;
`;

const Divider = styled.div`
  border-top: 1px solid ${(props) => props.theme.colours.whiteOpacity35};
  margin: 0px 10px;
`;

const MatchName = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
  padding: 10px 20px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const HeaderRowSmall = styled(Link)`
  display: flex;
  width: 100%;
  align-items: center;
  color: ${(props) => props.theme.commentary.colours.mainTextColour};
  justify-content: center;
  padding: 0 20px 5px 20px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const CompetitionName = styled.div`
  display: flex;
  margin-left: 5px;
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

const DateDiv = styled.div`
  display: flex;
  margin: 5px auto;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
`;
