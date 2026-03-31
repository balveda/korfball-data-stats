import React, { useState } from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import Switch from "react-switch";

import { KeyboardArrowUp as LessIcon } from "@styled-icons/material/KeyboardArrowUp";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";
import { Refresh as RefreshIcon } from "@styled-icons/material/Refresh";

import { Save as SaveIcon } from "@styled-icons/material/Save";

import IconWrapper from "./common/IconWrapper";

import { useAsync } from "../hooks/useAsync";

import { saveCompetition, importWkCompetition } from "../api/apiFunctions";

import CompetitionHeader from "./common/CompetitionHeader";

import { formatShortDate } from "../utils/formatText";
import PanelRow from "./common/PanelRow";

const AdminCompetition = ({ competition }) => {
  const { getAccessTokenSilently } = useAuth0();
  const { run, isLoading, isSuccess } = useAsync();
  const {
    run: runImport,
    isLoading: isLoadingImport,
    isSuccess: isSuccessImport,
  } = useAsync();
  const [showDetails, setShowDetails] = useState(true);
  const [competitionTitle, setCompetitionTitle] = useState(
    competition.competitionTitle
      ? competition.competitionTitle
      : competition.title
      ? competition.title
      : ""
  );
  const [competitionDescription, setCompetitionDescription] = useState(
    competition.competitionDescription ? competition.competitionDescription : ""
  );
  const [competitionName, setCompetitionName] = useState(
    competition.competitionName ? competition.competitionName : ""
  );
  const [matchPeriods, setMatchPeriods] = useState(
    competition.matchPeriods ? competition.matchPeriods : 4
  );
  const [matchDuration, setMatchDuration] = useState(
    competition.matchDuration ? competition.matchDuration : 2400
  );
  const [featuredImage, setFeaturedImage] = useState(
    competition.featuredImage ? competition.featuredImage : ""
  );

  const [seniorInternationalCompetition, setSeniorInternationalCompetition] =
    useState(
      competition.seniorInternationalCompetition
        ? competition.seniorInternationalCompetition
        : false
    );

  const [useYouTubeThumbnails, setUseYouTubeThumbnails] = useState(
    competition.useYouTubeThumbnails
  );

  const handleSaveCompetition = async () => {
    const token = await getAccessTokenSilently();
    await run(
      saveCompetition({
        competition: {
          ...competition,
          competitionTitle,
          competitionName,
          competitionDescription,
          matchPeriods,
          featuredImage,
          useYouTubeThumbnails,
          seniorInternationalCompetition,
        },
        token,
      })
    );
  };

  const handleUpdateCompetition = async () => {
    await runImport(
      importWkCompetition({
        competitionId: competition.competitionId,
      })
    );
  };

  const updatedMessage = isLoading ? "saving..." : isSuccess ? "Saved" : "";
  const importUpdatedMessage = isLoadingImport
    ? "updating..."
    : isSuccessImport
    ? "Updated"
    : "";

  return (
    <Container>
      <HeaderRow>
        <CompetitionHeader competition={competition} />
        <MoreLessIconWrapper
          size={34}
          onClick={() => setShowDetails((state) => !state)}
        >
          {showDetails ? <LessIcon /> : <MoreIcon />}
        </MoreLessIconWrapper>
      </HeaderRow>
      {showDetails && (
        <>
          <PanelRow>
            <Label>Competition Id:</Label>
            <Value>{competition.competitionId}</Value>
            <Label>Start date</Label>
            <Value>{formatShortDate(competition.startDate)}</Value>
          </PanelRow>
          <PanelRow>
            <Label>Number of matches imported:</Label>
            <Value>{competition.competitionSummary.numberOfWkMatches}</Value>
            <Label>Number of captured matches</Label>
            <Value>
              {competition.competitionSummary.numberOfCapturedMatches}
            </Value>
          </PanelRow>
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
            <Label>Use YouTube Thumbnails</Label>
            <ToggleSwitch
              uncheckedIcon={false}
              checkedIcon={false}
              height={24}
              width={50}
              onChange={(e) => setUseYouTubeThumbnails(e)}
              checked={!!useYouTubeThumbnails}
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
          <PanelRow>
            <StyledLink to={`/competition/${competition.competitionId}`}>
              View competition
            </StyledLink>
          </PanelRow>
          <PanelRow>
            <MetaButton
              active={!isLoadingImport}
              onClick={() => handleUpdateCompetition()}
            >
              <IconWrapper size={22} clickable>
                <RefreshIcon />
              </IconWrapper>
              <ButtonText>Update competition</ButtonText>
            </MetaButton>
            <UpdatedMessage>{importUpdatedMessage}</UpdatedMessage>
          </PanelRow>
          <ButtonsRow>
            <MetaButton
              active={!isLoading}
              onClick={() => handleSaveCompetition()}
            >
              <IconWrapper size={22} clickable>
                <SaveIcon />
              </IconWrapper>
              <ButtonText>Save</ButtonText>
            </MetaButton>
            <UpdatedMessage>{updatedMessage}</UpdatedMessage>
          </ButtonsRow>
        </>
      )}
    </Container>
  );
};

export default AdminCompetition;

const Container = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
  justify-content: center;
  margin: 10px auto;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  line-height: 1.4;
`;

const ToggleSwitch = styled(Switch)`
  margin-top: 3px;
`;

const MoreLessIconWrapper = styled(IconWrapper)`
  position: absolute;
  top: 8px;
  right: 4px;
`;

const HeaderRow = styled(PanelRow)`
  position: relative;
`;

const UpdatedMessage = styled.div`
  display: flex;
`;

const StyledLink = styled(Link)`
  color: ${(props) => props.theme.colours.mainColour};
  text-decoration: none;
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
