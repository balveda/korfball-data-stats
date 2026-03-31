import React from "react";
import styled from "styled-components";

import { SupervisorAccount as PlayersIcon } from "@styled-icons/material/SupervisorAccount";
import { Settings as SettingsIcon } from "@styled-icons/material/Settings";
import { Assessment as StatsIcon } from "@styled-icons/material/Assessment";

import IconWrapper from "./common/IconWrapper";

const PlaylistMenu = ({
  showPlayers,
  showPlaylistSettings,
  showMatchPanel,
  setShowPlayers,
  setShowPlaylistSettings,
  setShowMatchPanel,
  showInColumn,
  playlistObject,
}) => {
  return (
    <Container showInColumn={showInColumn}>
      <MenuIconWrapper
        active={showPlayers}
        size={28}
        onClick={() => {
          setShowPlayers((state) => !state);
          setShowPlaylistSettings(false);
          setShowMatchPanel(false);
        }}
      >
        <PlayersIcon />
      </MenuIconWrapper>
      {playlistObject.type !== "attacks" && (
        <MenuIconWrapper
          active={showPlaylistSettings}
          size={28}
          onClick={() => {
            setShowPlaylistSettings((state) => !state);
            setShowPlayers(false);
            setShowMatchPanel(false);
          }}
        >
          <SettingsIcon />
        </MenuIconWrapper>
      )}

      <Divider />
      <MenuIconWrapper
        active={showMatchPanel}
        size={28}
        onClick={() => {
          setShowMatchPanel((state) => !state);
          setShowPlaylistSettings(false);
          setShowPlayers(false);
        }}
      >
        <StatsIcon />
      </MenuIconWrapper>
    </Container>
  );
};

export default PlaylistMenu;

const Container = styled.div`
  z-index: 50000;
  display: flex;
  flex-direction: ${(props) => (props.showInColumn ? "column" : "row")};
  align-items: center;
`;

const MenuIconWrapper = styled(IconWrapper)`
  display: flex;
  flex-direction: row;
  color: ${(props) => props.theme.colours.matchHeaderIconColour};
  cursor: pointer;
  &:hover {
    opacity: 1;
  }
  height: 40px;
  width: 40px;
  align-items: center;
  margin: 2px;
  padding: 2px;
  opacity: ${(props) => (props.active ? 1 : 0.6)};
  justify-content: center;
  align-items: center;
`;

const Divider = styled.div`
  display: flex;
  margin: auto 3px;
  height: 24px;
  width: 3px;
  background-color: ${(props) => props.theme.colours.menuDividerBackground};
  border-radius: 20%;
`;

// const MetaButton = styled.div`
//   display: flex;
//   flex-direction: row;
//   align-items: center;
//   text-decoration: none;
//   &:hover {
//     border: 1px solid ${(props) => props.theme.colours.buttonBorderActive};
//     opacity: ${(props) => (props.active ? 1 : 0.8)};
//   }
//   &:active {
//     opacity: 1;
//     transform: translateY(2px);
//   }
//   cursor: pointer;
//   border-radius: 4px;
//   margin: 5px;
//   padding: 0 3px;
//   opacity: ${(props) => (props.active ? 1 : 0.7)};
//   background-color: ${(props) =>
//     props.theme.commentary.colours.buttonBackground};
//   border: ${(props) =>
//     props.active
//       ? `1px solid ${props.theme.commentary.colours.buttonBorderActive}`
//       : "1px solid transparent"};
//   user-select: none;
// `;

// const ButtonText = styled.div`
//   display: flex;
//   flex-direction: row;
//   margin: 2px;
//   text-decoration: none;
//   width: ${(props) => (props.width ? props.width : null)};
// `;
