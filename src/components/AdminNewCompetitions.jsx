import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { Audio } from "react-loader-spinner";

import { useAsync } from "../hooks/useAsync";

import { ImportExport as ImportIcon } from "@styled-icons/material/ImportExport";
import { ExpandMore as ShowMoreIcon } from "@styled-icons/material/ExpandMore";

import CompetitionHeader from "./common/CompetitionHeader";

import IconWrapper from "./common/IconWrapper";

import { formatShortDate } from "../utils/formatText";
import PanelRow from "./common/PanelRow";

import { importWkCompetition, getApiCompetitions } from "../api/apiFunctions";

async function fetchData({ run, setWkCompetitions }) {
  run(getApiCompetitions()).then((data) => {
    setWkCompetitions(
      data.map((c) => {
        c.competitionId = c.ID;
        return c;
      })
    );
  });
}
// not in used
const AdminNewCompetitions = ({ competitions }) => {
  const navigate = useNavigate();
  const { run, isLoading } = useAsync();
  const [numberOfItemsToShow, setNumberOfItemsToShow] = useState(5);
  const [wkCompetitions, setWkCompetitions] = useState([]);

  useEffect(() => {
    fetchData({
      run,
      setWkCompetitions,
    });
  }, [run]);

  const handleShowMore = () => {
    setNumberOfItemsToShow(Infinity);
  };

  const handleImportCompetition = async (competitionId) => {
    const response = await importWkCompetition({ competitionId });
    if (response?.competitionId && Number.isInteger(response.competitionId)) {
      navigate(`/competition/${response.competitionId}`);
    } else {
      console.error(response);
    }
  };
  return (
    <Container>
      {isLoading && (
        <CentreWrapper>
          <Audio
            height="100"
            width="100"
            color="#4fa94d"
            ariaLabel="audio-loading"
            wrapperStyle={{}}
            wrapperClass="wrapper-class"
            visible={true}
          />
        </CentreWrapper>
      )}
      {wkCompetitions
        .filter(
          (competition) =>
            !competitions.find(
              (c) =>
                c.competitionId === competition.competitionId &&
                c.competitionSummary &&
                c.competitionSummary.numberOfWkMatches > 0
            )
        )
        .slice(0, numberOfItemsToShow)
        .map((competition) => {
          return (
            <Section key={competition.competitionId}>
              <CompetitionHeader
                competition={{
                  ...competition,
                  competitionTitle: competition.title,
                  logoType: "customLogos1",
                  logoIdentifier: "IKFLogo",
                  colour: "#004e98",
                  textColour: "white",
                  logoDimensions: {
                    width: 61,
                    height: 60,
                  },
                }}
              />
              <PanelRow>
                <Label>Start date:</Label>
                <Value>{formatShortDate(competition.start_date)}</Value>

                <MetaButton
                  onClick={() =>
                    handleImportCompetition(competition.competitionId)
                  }
                  active={true}
                >
                  <IconWrapper size={22}>
                    <ImportIcon />
                  </IconWrapper>
                  <ButtonText>Import</ButtonText>
                </MetaButton>
              </PanelRow>
            </Section>
          );
        })}
      {numberOfItemsToShow < 10000 && (
        <ShowMoreRow>
          <ShowMoreLabel onClick={handleShowMore}>Show more</ShowMoreLabel>
          <IconWrapper size={32} clickable>
            <ShowMoreIcon />
          </IconWrapper>
        </ShowMoreRow>
      )}
    </Container>
  );
};

export default AdminNewCompetitions;

const Container = styled.div`
  display: flex;
  width: 100%;
  flex-direction: column;
  justify-content: center;
  margin: 10px auto;
  line-height: 1.4;
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const ShowMoreRow = styled(PanelRow)`
  justify-content: center;
`;

const ShowMoreLabel = styled.div`
  cursor: pointer;
  display: flex;
`;

const Label = styled.div`
  display: flex;
  align-items: center;
  flex: 1;
`;

const Value = styled.div`
  display: flex;
  align-items: center;
  flex: 1;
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

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;
