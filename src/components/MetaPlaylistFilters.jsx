import React, { useState } from "react";
import styled from "styled-components";

import { metaPlaylists } from "../data/playlists";

import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";

import CustomScrollContainer from "./common/CustomScrollContainer";
import PanelRow from "./common/PanelRow";
import { TeamToken } from "./common/Tokens";
import IconWrapper from "./common/IconWrapper";

const MetaPlaylistFilters = ({
  currentMetaPlaylistType,
  setCurrentMetaPlaylistType,
  teams,
  match,
}) => {
  const [showAllPlaylists, setShowAllPlaylists] = useState(false);
  const homeTeam = teams.find((t) => t.teamId === match.homeTeamId);
  const awayTeam = teams.find((t) => t.teamId === match.awayTeamId);
  return (
    <Container>
      <CustomScrollContainer>
        {metaPlaylists
          .filter((metaPlaylist, index) => showAllPlaylists || index < 4)
          .map((metaPlaylist) => {
            return (
              <MetaPlaylistWrapper
                key={metaPlaylist.metaPlaylistType}
                active={
                  currentMetaPlaylistType === metaPlaylist.metaPlaylistType
                }
                onClick={() =>
                  setCurrentMetaPlaylistType(metaPlaylist.metaPlaylistType)
                }
              >
                <Header
                  active={
                    currentMetaPlaylistType === metaPlaylist.metaPlaylistType
                  }
                >
                  {metaPlaylist.title.includes("Home") && (
                    <TeamToken team={homeTeam} />
                  )}
                  {metaPlaylist.title.includes("Away") && (
                    <TeamToken team={awayTeam} />
                  )}
                  <TitleText>
                    {metaPlaylist.title
                      .replace(/Home team/g, "")
                      .replace(/Away team/g, "")}
                  </TitleText>
                </Header>
                <DescriptionSection
                  active={
                    currentMetaPlaylistType === metaPlaylist.metaPlaylistType
                  }
                >
                  <p>{metaPlaylist.description}</p>
                </DescriptionSection>
              </MetaPlaylistWrapper>
            );
          })}
        {!showAllPlaylists && (
          <ShowAllRow onClick={() => setShowAllPlaylists(true)}>
            <ShowAllText>show more playlists</ShowAllText>
            <IconWrapper size={22}>
              <MoreIcon />
            </IconWrapper>
          </ShowAllRow>
        )}
      </CustomScrollContainer>
    </Container>
  );
};

export default MetaPlaylistFilters;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-size: 16px;
  margin-top: 5px;
  height: 350px;
`;

const TitleText = styled.div`
  display: flex;
  margin-bottom: 3px;
`;

const MetaPlaylistWrapper = styled.div`
  display: flex;
  flex-direction: column;
  margin: 5px 0;
  cursor: ${(props) => (props.active ? "default" : "pointer")};
  opacity: ${(props) => (props.active ? 1 : 0.7)};
  &:hover {
    opacity: ${(props) => (props.active ? 1 : 0.8)};
  }
  border: 1px solid
    ${(props) =>
      props.active
        ? props.theme.colours.whiteOpacity80
        : props.theme.colours.whiteOpacity60};
  border-radius: 2px;
`;

const Header = styled(PanelRow)`
  font-size: 18px;
  cursor: ${(props) => (props.active ? "default" : "pointer")};
  align-items: center;
`;

const DescriptionSection = styled(PanelRow)`
  line-height: 1.5;
  padding: 0 10px;
  cursor: ${(props) => (props.active ? "default" : "pointer")};
`;

const ShowAllRow = styled(PanelRow)`
  justify-content: center;
`;

const ShowAllText = styled.div`
  display: flex;
  align-items: center;
  margin-right: 5px;
`;
