import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { OndemandVideo as PlaylistIcon } from "@styled-icons/material/OndemandVideo";

import PanelRow from "./common/PanelRow";
import IconWrapper from "./common/IconWrapper";

import {
  createPlaylistMarkersFromObject,
  getPlaylistTimeFromMarkers,
} from "../utils/playlistFunctions";

import { convertToMinutes } from "../utils/formatText";

const MetaPlaylistLinks = ({ metaPlaylists, match, allActions }) => {
  metaPlaylists.map((metaPlaylist) => {
    const playlistMarkers =
      allActions.length > 0
        ? createPlaylistMarkersFromObject({
            playlistObject: metaPlaylist.playlistObject,
            allActions,
            offsetAfter: 3,
            offsetBefore: 3,
          })
        : [];
    metaPlaylist.videoTime = getPlaylistTimeFromMarkers({ playlistMarkers });

    return metaPlaylist;
  });
  return (
    <Container>
      {metaPlaylists
        .filter((m) => !m.hideInLists)
        .map((metaPlaylist) => {
          return (
            <MetaPlaylistWrapper
              key={metaPlaylist.metaPlaylistType}
              to={`/match-view/${match.matchId}/?metaPlaylist=${metaPlaylist.metaPlaylistType}`}
            >
              <Header>
                <IconWrapper size={30}>
                  <PlaylistIcon />
                </IconWrapper>
                <TitleText>{`${metaPlaylist.title} ${convertToMinutes(
                  metaPlaylist.videoTime
                )}`}</TitleText>
              </Header>
              <DescriptionSection>
                <p>{metaPlaylist.description}</p>
              </DescriptionSection>
            </MetaPlaylistWrapper>
          );
        })}
    </Container>
  );
};

export default MetaPlaylistLinks;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  font-size: 16px;
  margin-top: 5px;
  flex-wrap: wrap;
  justify-content: space-between;
  padding: 5px 10px;
`;

const TitleText = styled.div`
  display: flex;
  margin-left: 5px;
`;

const MetaPlaylistWrapper = styled(Link)`
  display: flex;
  flex-direction: column;
  text-decoration: none;
  margin: 5px;
  cursor: ${(props) => (props.active ? "default" : "pointer")};
  opacity: ${(props) => (props.active ? 1 : 0.6)};
  &:hover {
    opacity: ${(props) => (props.active ? 0.8 : 0.9)};
  }
  border: 1px solid
    ${(props) =>
      props.active
        ? props.theme.colours.whiteOpacity80
        : props.theme.colours.whiteOpacity60};
  border-radius: 2px;
  color: ${(props) => props.theme.colours.whiteOpacity80};
  width: 100%;
  @media (min-width: 768px) {
    width: 48%;
  }
`;

const Header = styled(PanelRow)`
  font-size: 18px;
  cursor: ${(props) => (props.active ? "default" : "pointer")};
`;

const DescriptionSection = styled(PanelRow)`
  line-height: 1.5;
  padding: 0 10px;
  cursor: ${(props) => (props.active ? "default" : "pointer")};
`;
