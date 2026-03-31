import React from "react";
import styled from "styled-components";
import Switch from "react-switch";

import { Palette } from "@styled-icons/material/Palette";
import { Refresh } from "@styled-icons/material/Refresh";
import { Cameraswitch } from "@styled-icons/material/Cameraswitch";
import { SwitchAccount } from "@styled-icons/material/SwitchAccount";
import { Comment } from "@styled-icons/material/Comment";
import { Flag } from "@styled-icons/material/Flag";

import ConfigCommentaryTeams from "./ConfigCommentaryTeams";
import CommentaryConfigPlayerSort from "./CommentaryConfigPlayerSort";

const CommentaryMenu = ({
  teams,
  handleSetAutoUpdateInterval,
  autoUpdateInterval,
  handleSaveTeam,
  showFullScreen,
  handleChangeShowGenderIcons,
  commentaryData,
  showApiFunctions,
  playersSortObjects,
  currentPlayersSortObject,
  handleChangeCurrentPlayersSortObject,
  handleChangeShowTeamLogos,
  handleChangeShowColours,
  handleShowNotifications,
  handleSwitchTeamSidesClick,
}) => {
  return (
    <Container showFullScreen={showFullScreen}>
      <CenteredRow>
        <MetaButton
          onClick={handleSwitchTeamSidesClick}
          size={38}
          active={true}
        >
          <ButtonText>Switch team sides</ButtonText>
          <SwitchIcon />
        </MetaButton>
      </CenteredRow>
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
      {showApiFunctions && (
        <>
          <Row>
            <RefreshIcon />
            <OptionLabel>Update frequency</OptionLabel>
            <MetaButton
              onClick={() => handleSetAutoUpdateInterval(2000)}
              active={autoUpdateInterval === 2000}
              noRightPadding
            >
              <ButtonText>2s</ButtonText>
            </MetaButton>

            <MetaButton
              onClick={() => handleSetAutoUpdateInterval(60000)}
              active={autoUpdateInterval === 60000}
              noRightPadding
            >
              <ButtonText>1m</ButtonText>
            </MetaButton>

            <MetaButton
              onClick={() => handleSetAutoUpdateInterval(null)}
              active={autoUpdateInterval === null}
              noRightPadding
            >
              <ButtonText>Off</ButtonText>
            </MetaButton>
          </Row>
          <Divider />
        </>
      )}
      <Row>
        <CommentIcon />
        <OptionLabel>Show notifications</OptionLabel>
        <ToggleSwitch
          height={20}
          width={40}
          checkedIcon={true}
          onChange={(state) => {
            handleShowNotifications(state);
          }}
          checked={commentaryData.showNotifications}
        />
      </Row>
      <Divider />
      <Row>
        <InfoIcon />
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
      </Row>
      <Divider />
      <Row>
        <FlagIcon />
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
        <PaletteIcon />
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

export default CommentaryMenu;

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

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
  text-decoration: none;
  opacity: 0.8;
`;

const Row = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
`;

const CenteredRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  text-decoration: none;
  &:hover {
    border: 2px solid
      ${(props) => props.theme.commentary.colours.buttonBorderActive};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  width: ${(props) => (props.width ? props.width : null)};
  cursor: pointer;
  border-radius: 5px;
  margin: 5px 5px 5px 15px;
  height: 32px;
  padding-right: ${(props) => (props.noRightPadding ? 0 : "5px")};
  opacity: ${(props) => (props.active ? 1 : 0.8)};
  color: ${(props) => props.theme.commentary.colours.buttonTextColour};
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  border: ${(props) =>
    props.active
      ? `2px solid ${props.theme.commentary.colours.buttonBorderActive}`
      : "2px solid transparent"};
`;

const Divider = styled.div`
  border-top: 1px solid ${(props) => props.theme.colours.whiteOpacity35};
  margin: 5px 10px;
`;

const PaletteIcon = styled(Palette)`
  align-item: left;
  margin-left: 10px;
  width: 32px;
  height: 32px;
  margin-bottom: 5px;
`;

const InfoIcon = styled(SwitchAccount)`
  align-item: left;
  height: 36px;
  margin-left: 10px;
  width: 32px;
  height: 32px;
`;

const RefreshIcon = styled(Refresh)`
  cursor: pointer;
  align-item: left;
  width: 32px;
  height: 32px;
  margin-left: 10px;
`;

const CommentIcon = styled(Comment)`
  cursor: pointer;
  align-item: left;
  width: 32px;
  height: 32px;
  margin-left: 10px;
`;

const FlagIcon = styled(Flag)`
  cursor: pointer;
  align-item: left;
  width: 32px;
  height: 32px;
  margin-left: 10px;
`;

const SwitchIcon = styled(Cameraswitch)`
  cursor: pointer;
  align-item: left;
  width: 24px;
  height: 24px;
  margin-left: 10px;
`;

const ToggleSwitch = styled(Switch)`
  margin-top: 3px;
  margin-left: auto;
`;
