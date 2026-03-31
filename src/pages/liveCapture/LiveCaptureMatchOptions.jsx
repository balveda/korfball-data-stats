import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { CreateNewFolder } from "@styled-icons/material/CreateNewFolder";
import { AddToQueue as CaptureIcon } from "@styled-icons/material/AddToQueue";
import { Delete as DeleteIcon } from "@styled-icons/material/Delete";

import PanelRow from "../../components/common/PanelRow";
import IconWrapper from "../../components/common/IconWrapper";

const LiveCaptureMatchOptions = ({
  match,
  processCloneMatch,
  handleDeleteMatch,
}) => {
  const showResumeCapture = true;
  const showProcessCloneMatch = true;
  const showDeleteThisMatch = true;
  return (
    <Container key={match.matchId}>
      {showResumeCapture && (
        <Row>
          <DescriptionText>
            Continue capturing stats from this match
          </DescriptionText>
          <MetaButtonLink to={`/live-capture-match/${match.matchId}`}>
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
    </Container>
  );
};

export default LiveCaptureMatchOptions;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  background-color: ${(props) => props.theme.colours.mainAccentBackground};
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
