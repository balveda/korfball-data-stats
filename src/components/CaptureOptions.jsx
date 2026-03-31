import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { CreateNewFolder } from "@styled-icons/material/CreateNewFolder";
import { KeyboardArrowUp as LessIcon } from "@styled-icons/material/KeyboardArrowUp";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";
import { AddToQueue as CaptureIcon } from "@styled-icons/material/AddToQueue";
import { AddLocation as LocationIcon } from "@styled-icons/material/AddLocation";
import { PlayCircleOutline as PlayIcon } from "@styled-icons/material/PlayCircleOutline";
import { Share as ShareIcon } from "@styled-icons/material/Share";
import { ContentCopy as CopyIcon } from "@styled-icons/material/ContentCopy";
import { Delete as DeleteIcon } from "@styled-icons/material/Delete";
import { Update as UpdateIcon } from "@styled-icons/material/Update";

import PanelRow from "./common/PanelRow";
import IconWrapper from "./common/IconWrapper";
import RowLinks from "./common/RowLinks";

const CaptureOptions = ({
  match,
  createMatchFromWK,
  goToMatchCapture,
  processCloneMatch,
  handleDeleteMatch,
  handleShowShareOptions,
  handleImportApiMatch,
  handleProcessMatchStats,
}) => {
  const matchObjectType = Number.isInteger(match.matchId) ? "wkMatch" : "match";
  const showResumeCapture =
    match.captureSummary && !match.matchComplete && goToMatchCapture;
  const showAddShotLocations =
    match.matchComplete && match.captureSummary && goToMatchCapture;
  const showProcessCloneMatch = match.captureSummary && processCloneMatch;
  const showViewPublicMatch = match.public;
  const showImportData =
    matchObjectType === "wkMatch" &&
    (!match.videoURL ||
      match.numberOfPlayers === 0 ||
      match.numberOfActions === 0);
  const showProcessMatchStats =
    !match.statsUpdatedAfterMatch && match.matchComplete;
  const showCaptureThisMatch =
    !match.captureSummary && match.videoURL && match.numberOfPlayers > 0;
  const showDeleteThisMatch = match.captureSummary && handleDeleteMatch;
  const showShareOptions = match.captureSummary && match.showShareOptions;
  return (
    <Container key={match.matchId}>
      {showResumeCapture && (
        <Row>
          <DescriptionText>
            Continue capturing stats from this match
          </DescriptionText>
          <MetaButtonLink to={`/match-capture/${match.matchId}`}>
            <Text>Resume capture</Text>
            <IconWrapper size={25}>
              <CaptureIcon />
            </IconWrapper>
          </MetaButtonLink>
        </Row>
      )}
      {showProcessCloneMatch && (
        <Row>
          <DescriptionText>
            Clone this match and go to capture page
          </DescriptionText>
          <MetaButton
            active={match.videoURL}
            clickable={match.videoURL}
            onClick={() => {
              processCloneMatch({ matchId: match.matchId });
            }}
          >
            <Text>Clone match</Text>
            <IconWrapper size={25}>
              <CreateNewMatchIcon />
            </IconWrapper>
          </MetaButton>
        </Row>
      )}
      {showViewPublicMatch && (
        <Row>
          <DescriptionText>View public match</DescriptionText>
          <MetaButtonLink to={`/match-view/${match.matchId}`}>
            <Text>View match</Text>
            <IconWrapper size={25}>
              <PlayIcon />
            </IconWrapper>
          </MetaButtonLink>
        </Row>
      )}
      {showImportData && (
        <Row>
          <DescriptionText>
            {`Players:  ${
              match.numberOfPlayers ? match.numberOfPlayers : 0
            } Actions:  ${match.numberOfActions ? match.numberOfActions : 0}${
              match.videoURL ? "" : ", Video not available"
            }`}
          </DescriptionText>

          <MetaButton
            clickable={true}
            onClick={() =>
              handleImportApiMatch({
                matchId: match.matchId,
                competitionId: match.competitionId,
                seniorInternationalMatch: match.seniorInternationalMatch,
              })
            }
          >
            <Text>import data</Text>
            <IconWrapper size={25}>
              <UpdateIcon />
            </IconWrapper>
          </MetaButton>
        </Row>
      )}
      {showProcessMatchStats && (
        <Row>
          <DescriptionText>
            {match.statsUpdatedAfterMatch
              ? "match stats updated"
              : "match stats not updated"}
          </DescriptionText>
          {!match.statsUpdatedAfterMatch && (
            <MetaButton
              clickable={true}
              onClick={() =>
                handleProcessMatchStats({
                  matchId: match.matchId,
                })
              }
            >
              <Text>process data</Text>
              <IconWrapper size={25}>
                <UpdateIcon />
              </IconWrapper>
            </MetaButton>
          )}
        </Row>
      )}
      {showCaptureThisMatch && (
        <Row>
          <DescriptionText>Capture this match</DescriptionText>
          <MetaButton
            active={match.videoURL}
            clickable={match.videoURL}
            onClick={() => {
              createMatchFromWK({
                wkMatchId: match.matchId,
              });
            }}
          >
            <Text>Capture match</Text>
            <IconWrapper size={25}>
              <CreateNewMatchIcon />
            </IconWrapper>
          </MetaButton>
        </Row>
      )}
      {showAddShotLocations && (
        <Row>
          <DescriptionText>
            {match.shotLocationsSet
              ? "Edit shot locations on this match"
              : "Add shot locations to this match"}
          </DescriptionText>
          <MetaButton
            active={match.videoURL}
            clickable={match.videoURL}
            onClick={() => {
              goToMatchCapture({ matchId: match.matchId, enhance: true });
            }}
          >
            <Text>
              {match.shotLocationsSet
                ? "Edit shot locations"
                : "Add shot locations"}
            </Text>
            <IconWrapper size={25}>
              <LocationIcon />
            </IconWrapper>
          </MetaButton>
        </Row>
      )}
      {showDeleteThisMatch && (
        <Row>
          <DescriptionText>Delete this match permanently</DescriptionText>
          <MetaButton
            active={match.videoURL}
            clickable={match.videoURL}
            onClick={() => {
              handleDeleteMatch({ match });
            }}
          >
            <Text>Delete match</Text>
            <IconWrapper size={25}>
              <DeleteIcon />
            </IconWrapper>
          </MetaButton>
        </Row>
      )}
      {match.captureSummary && (
        <Row>
          <DescriptionText>Share this match</DescriptionText>
          <MetaButton
            active={match.videoURL}
            clickable={match.videoURL}
            onClick={() => {
              handleShowShareOptions({
                matchId: match.matchId,
                newShowShareOptions: !match.showShareOptions,
              });
            }}
          >
            <Text>Share options</Text>
            <IconWrapper size={25}>
              <ShareIcon />
            </IconWrapper>
            <IconWrapper size={25}>
              {match.shareOptions ? <LessIcon /> : <MoreIcon />}
            </IconWrapper>
          </MetaButton>
        </Row>
      )}
      {showShareOptions && (
        <Row>
          <UrlDiv>{`Link to view match: ${window.location.origin}/match-view/${match.matchId}`}</UrlDiv>
          <MetaButton
            active={match.videoURL}
            clickable={match.videoURL}
            onClick={() => {
              navigator.clipboard.writeText(
                `${window.location.origin}/match-view/${match.matchId}`
              );
            }}
          >
            <Text>Copy url</Text>
            <IconWrapper size={25}>
              <CopyIcon />
            </IconWrapper>
          </MetaButton>
        </Row>
      )}
      <RowLinks match={match} rowType="borderBottom" />
    </Container>
  );
};

export default CaptureOptions;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  background-color: ${(props) => props.theme.colours.mainAccentBackground};
`;

const UrlDiv = styled.div`
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
`;

const Row = styled(PanelRow)`
  border-bottom: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
`;

const MetaButtonLink = styled(Link)`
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

const Text = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
`;

const DescriptionText = styled.div`
  display: flex;
  margin-right: 5px;
  flex-grow: 1;
`;

const CreateNewMatchIcon = styled(CreateNewFolder)`
  height: 26px;
  width: 26px;
`;
