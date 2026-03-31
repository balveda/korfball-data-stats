import React, { useState } from "react";
import styled from "styled-components";
import Switch from "react-switch";

import { Save as SaveIcon } from "@styled-icons/material/Save";
import IconWrapper from "./common/IconWrapper";

import { formatShortDate } from "../utils/formatText";
import PanelRow from "./common/PanelRow";

const AdminCompetitionDetails = ({
  competition,
  handleSaveCompetition,
  isLoadingSaveCompetition,
  updatedMessage,
}) => {
  const [competitionTitle, setCompetitionTitle] = useState(
    competition.competitionTitle
  );
  const [competitionDescription, setCompetitionDescription] = useState(
    competition.competitionDescription
  );
  const [competitionName, setCompetitionName] = useState(
    competition.competitionName
  );
  const [matchPeriods, setMatchPeriods] = useState(competition.matchPeriods);
  const [matchDuration, setMatchDuration] = useState(competition.matchDuration);
  const [featuredImage, setFeaturedImage] = useState(competition.featuredImage);
  const [featuredImageWidth, setFeaturedImageWidth] = useState(
    competition.featuredImageWidth
  );
  const [featuredImageHeight, setFeaturedImageHeight] = useState(
    competition.featuredImageHeight
  );
  const [showOnHomePage, setShowOnHomePage] = useState(
    competition.showOnHomePage ? competition.showOnHomePage : false
  );
  const [seniorInternationalCompetition, setSeniorInternationalCompetition] =
    useState(
      competition.seniorInternationalCompetition
        ? competition.seniorInternationalCompetition
        : false
    );

  const saveCompetition = () =>
    handleSaveCompetition({
      ...competition,
      competitionTitle,
      competitionName,
      competitionDescription,
      matchPeriods,
      featuredImage,
      seniorInternationalCompetition,
      showOnHomePage,
      featuredImageHeight,
      featuredImageWidth,
    });
  return (
    <Container>
      <PanelRow>
        <Label>Competition Id:</Label>
        <Value>{competition.competitionId}</Value>
        <Label>Start date</Label>
        <Value>{formatShortDate(competition.startDate)}</Value>
      </PanelRow>
      {competition.competitionSummary && (
        <PanelRow>
          <Label>Number of matches imported:</Label>
          <Value>{competition.competitionSummary.numberOfMatches}</Value>
          <Label>Number of captured matches</Label>
          <Value>
            {competition.competitionSummary.numberOfCapturedMatches}
          </Value>
        </PanelRow>
      )}
      <PanelRow>
        <Label>Title</Label>
        <Input
          value={competitionTitle}
          onChange={(e) => setCompetitionTitle(e.target.value)}
          width="400px"
        />
      </PanelRow>
      <PanelRow>
        <Label>Competition name</Label>
        <Input
          value={competitionName}
          onChange={(e) => setCompetitionName(e.target.value)}
          width="100%"
        />
      </PanelRow>
      <PanelRow>
        <Label>Description</Label>
        <Input
          value={competitionDescription}
          onChange={(e) => setCompetitionDescription(e.target.value)}
          width="100%"
        />
      </PanelRow>
      <PanelRow>
        <Label>Match periods</Label>
        <Input
          type="number"
          value={matchPeriods}
          onChange={(e) => setMatchPeriods(e.target.value)}
          width="60px"
        />
      </PanelRow>
      <PanelRow>
        <Label>Match duration</Label>
        <Input
          type="number"
          value={matchDuration}
          onChange={(e) => setMatchDuration(e.target.value)}
          width="120px"
        />
      </PanelRow>
      <PanelRow>
        <Label>Featured image</Label>
        <Input
          type="text"
          value={featuredImage}
          onChange={(e) => setFeaturedImage(e.target.value)}
          width="430px"
        />
      </PanelRow>
      <PanelRow>
        <Label>Featured image width</Label>
        <Input
          type="text"
          value={featuredImageWidth}
          onChange={(e) => setFeaturedImageWidth(e.target.value)}
          width="430px"
        />
      </PanelRow>
      <PanelRow>
        <Label>Featured image height</Label>
        <Input
          type="text"
          value={featuredImageHeight}
          onChange={(e) => setFeaturedImageHeight(e.target.value)}
          width="430px"
        />
      </PanelRow>
      <PanelRow>
        <Label>Show on home page</Label>
        <ToggleSwitch
          uncheckedIcon={false}
          checkedIcon={false}
          height={24}
          width={50}
          onChange={(e) => setShowOnHomePage(e)}
          checked={showOnHomePage}
        />
      </PanelRow>

      <PanelRow>
        <Label>Senior international competition</Label>
        <ToggleSwitch
          uncheckedIcon={false}
          checkedIcon={false}
          height={24}
          width={50}
          onChange={(e) => setSeniorInternationalCompetition(e)}
          checked={!!seniorInternationalCompetition}
        />
      </PanelRow>
      <ButtonsRow>
        <MetaButton
          active={!isLoadingSaveCompetition}
          onClick={() => saveCompetition()}
        >
          <IconWrapper size={22} clickable>
            <SaveIcon />
          </IconWrapper>
          <ButtonText>Save</ButtonText>
        </MetaButton>
        <UpdatedMessage>{updatedMessage}</UpdatedMessage>
      </ButtonsRow>
    </Container>
  );
};

export default AdminCompetitionDetails;

const Container = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
  justify-content: center;
  margin: 10px auto;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  line-height: 1.4;
`;

const MetaButton = styled.button`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 3px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
    background: ${(props) =>
      props.colour || props.theme.colours.blackOpacity80};
    color: ${(props) => props.textColour || props.theme.colours.whiteOpacity80};
  }
  opacity: ${(props) => (props.active ? 1 : 0.5)};
  &:active {
    transform: translateY(2px);
  }
  color: ${(props) => props.textColour || props.theme.colours.whiteOpacity60};
  background-color: ${(props) =>
    props.colour || props.theme.colours.blackOpacity60};
  cursor: pointer;
  margin-right: 5px;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
`;

const Input = styled.input`
  display: flex;
  justify-content: center;
  flex-direction: column;
  height: 40px;
  padding: 4px;
  width: ${(props) => props.width};
  outline: none;
  color: white;
  background-color: transparent;
  border-color: ${(props) => props.theme.colours.whiteOpacity20};
  border-radius: 3px;
  &:focus {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
`;

const ToggleSwitch = styled(Switch)`
  margin-top: 3px;
`;

const UpdatedMessage = styled.div`
  display: flex;
`;

const ButtonsRow = styled(PanelRow)``;

const Label = styled.div`
  display: flex;
  align-items: center;
  white-space: nowrap;
  margin-right: 10px;
`;

const Value = styled.div`
  display: flex;
  align-items: center;
  width: 50%;
`;
