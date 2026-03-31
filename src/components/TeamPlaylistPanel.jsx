import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { OndemandVideo as PlaylistIcon } from "@styled-icons/material/OndemandVideo";

import IconWrapper from "./common/IconWrapper";

import { teamPlaylists } from "../data/playlists";
import { convertToMinutes } from "../utils/formatText";

const TeamPlaylistPanel = ({ team, filterCompetitionId }) => {
  const playlistInformation = filterCompetitionId
    ? team.playlistInformation.filter(
        (i) => i.competitionId === filterCompetitionId
      )
    : team.playlistInformation;
  const defaultDuration = 6;
  return (
    <Container>
      <PlaylistHeader>
        <Label>Video playlists</Label>
        <StatLabel>Clips</StatLabel>
        <StatLabel>Time</StatLabel>
        <IconWrapper size={30}></IconWrapper>
      </PlaylistHeader>
      {teamPlaylists.map((playlist, index) => {
        const count = playlistInformation.reduce((acc, val) => {
          return acc + val[playlist.countAttribute];
        }, 0);
        const duration = playlist.durationAttribute
          ? playlistInformation.reduce((acc, val) => {
              return acc + val[playlist.durationAttribute];
            }, 0)
          : count * defaultDuration;
        return (
          <Row key={playlist.param} stripe={index % 2 === 0}>
            <Label>{playlist.label}</Label>
            <StatLabel>{count}</StatLabel>
            <StatLabel>{convertToMinutes(duration)}</StatLabel>
            <Link
              to={`/playlist?teamId=${team.wkTeamId}&domain=team&playlist=${
                playlist.param
              }${
                filterCompetitionId
                  ? `&competitionId=${filterCompetitionId}`
                  : ""
              }`}
              style={{ textDecoration: "none" }}
            >
              <MetaButton>
                <PlaylistIconWrapper size={30}>
                  <PlaylistIcon />
                </PlaylistIconWrapper>
              </MetaButton>
            </Link>
          </Row>
        );
      })}
    </Container>
  );
};

export default TeamPlaylistPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  font-size: 14px;
  width: 100%;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
  text-decoration: none;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.buttonBackground};
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
`;

const PlaylistIconWrapper = styled(IconWrapper)`
  cursor: pointer;
`;

const PlaylistHeader = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  color: white;
  background-color: ${(props) => props.theme.colours.mainAccentBackground};
  padding: 5px;
  border-radius: 0;
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  background-color: ${(props) =>
    props.stripe
      ? props.theme.colours.rowBackgroundStripe
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding-left: 5px;
  min-height: 40px;
`;

const StatLabel = styled.div`
  display: flex;
  flex-direction: column;
  width: 120px;
  text-align: right;
  margin-right: 5px;
`;

const Label = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: auto;
  width: 30%;
`;
