import React from "react";
import styled from "styled-components";
import Switch from "react-switch";

import { Palette } from "@styled-icons/material/Palette";
import { Info } from "@styled-icons/material/Info";

import ConfigCommentaryTeams from "./ConfigCommentaryTeams";
import CommentaryConfigPlayerSort from "./CommentaryConfigPlayerSort";

const ManualCommentarySideMenu = ({
  teams,
  handleSaveTeam,
  showFullScreen,
  handleChangeShowGenderIcons,
  commentaryData,
  playersSortObjects,
  currentPlayersSortObject,
  handleChangeCurrentPlayersSortObject,
  handleChangeShowTeamLogos,
  handleChangeShowColours,
}) => {
  return (
    <Container showFullScreen={showFullScreen}>
      <Row>
        <InfoIconWrapper />
        <OptionLabel>Show gender icons</OptionLabel>
        <ToggleSwitch
          height={20}
          width={40}
          checkedIcon={true}
          onChange={(state) => {
            handleChangeShowGenderIcons(state);
          }}
          checked={commentaryData.showGenderIcons}
        />
      </Row>{" "}
      <Divider />
      <Row>
        <InfoIconWrapper />
        <OptionLabel>Show team flags/logos</OptionLabel>
        <ToggleSwitch
          height={20}
          width={40}
          checkedIcon={true}
          onChange={(state) => {
            handleChangeShowTeamLogos(state);
          }}
          checked={commentaryData.showTeamLogos}
        />
      </Row>
      <Divider />
      <Row>
        <CommentaryConfigPlayerSort
          playersSortObjects={playersSortObjects}
          currentPlayersSortObject={currentPlayersSortObject}
          handleChangeCurrentPlayersSortObject={
            handleChangeCurrentPlayersSortObject
          }
        />
      </Row>
      <Divider />
      <Row>
        <PaletteIconWrapper />
        <OptionLabel>Show team colours</OptionLabel>
        <ToggleSwitch
          height={20}
          width={40}
          checkedIcon={true}
          onChange={(state) => {
            handleChangeShowColours(state);
          }}
          checked={commentaryData.showTeamColours}
        />
      </Row>
      {commentaryData.showTeamColours && (
        <>
          <Divider />
          <ConfigCommentaryTeams
            teams={teams}
            handleSaveTeam={handleSaveTeam}
          />
        </>
      )}
    </Container>
  );
};

export default ManualCommentarySideMenu;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  color: ${(props) => props.theme.commentary.colours.navTextColour};
  background-color: ${(props) => props.theme.commentary.colours.navBackground};
  padding: 5px 10px 0px 0px;
  align-items: left;
  position: relative;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const OptionLabel = styled.div`
  display: flex;
  align-items: center;
  width: 50%;
  margin: 0 auto 0 10px;
`;

const Row = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
`;

const Divider = styled.div`
  border-top: 1px solid ${(props) => props.theme.colours.whiteOpacity35};
  margin: 5px 10px;
`;

const PaletteIconWrapper = styled(Palette)`
  align-item: left;
  margin-left: 10px;
  width: 32px;
  height: 32px;
`;

const InfoIconWrapper = styled(Info)`
  align-item: left;
  height: 36px;
  margin-left: 10px;
  width: 32px;
  height: 32px;
`;

const ToggleSwitch = styled(Switch)`
  margin-top: 3px;
  margin-left: auto;
`;
