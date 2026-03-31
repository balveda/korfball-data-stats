import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { Audio } from "react-loader-spinner";

import { KeyboardArrowUp as LessIcon } from "@styled-icons/material/KeyboardArrowUp";
import { KeyboardArrowDown as MoreIcon } from "@styled-icons/material/KeyboardArrowDown";
import { Close as CloseIcon } from "@styled-icons/material/Close";

import PlayersTable from "./PlayersTable";

import TeamCompetitionMatches from "./TeamCompetitionMatches";
import SpriteIcon from "./common/SpriteIcon";

import TeamPlaylistPanel from "./TeamPlaylistPanel";
import DataAttributePanel from "./DataAttributePanel";

import IconWrapper from "./common/IconWrapper";
import CustomScrollContainer from "./common/CustomScrollContainer";

import { labelFormats } from "../utils/formatText";
import useFetch from "../hooks/useFetch";

const TeamPanel = ({
  team,
  teams,
  competitions,
  dataAttributes,
  averageData,
  leagues,
  setSelectedTeam,
}) => {
  const [teamData, setTeamData] = useState();
  const [controlledDataAttributes, setControlledDataAttributes] =
    useState(dataAttributes);
  const { response } = useFetch(`/api/teams/getTeamData/${team.wkTeamId}`);

  useEffect(() => {
    if (response && !teamData) {
      setTeamData(response);
    }
  }, [response, teamData]);

  const handleShowHideInformation = (dataAttribute) => {
    setControlledDataAttributes(
      [...controlledDataAttributes].map((a) => {
        if (a.dataAttribute === dataAttribute) {
          a.active = !a.active;
        }
        return a;
      })
    );
  };

  return (
    <Container>
      <TeamHeader backgroundColor={team.colour}>
        <HeaderTeam>
          <SpriteIcon item={team} height={24} />
          <TeamName>{team.teamName}</TeamName>
        </HeaderTeam>
        <CloseIconWrapper size={32} onClick={() => setSelectedTeam(null)}>
          <CloseIcon />
        </CloseIconWrapper>
      </TeamHeader>
      <CustomScrollContainer>
        <InnerContainer>
          <Table>
            <TeamRow>
              <StatWrapper>{`${team.teamStats.numberOfMatches} matches`}</StatWrapper>
              <StatWrapper>{`${team.teamStats.numberOfShots} shots`}</StatWrapper>
              <StatWrapper>{`${team.teamStats.numberOfGoals} goals`}</StatWrapper>
            </TeamRow>
            <TeamRow stripe={true}>
              <StatLabel />
              <StatValue>
                <SmallTeam>
                  <SpriteIcon item={team} height={18} />
                </SmallTeam>
              </StatValue>
              <StatValue>Average</StatValue>
              <IconWrapper size={30} />
            </TeamRow>
            {controlledDataAttributes.map((d, index) => {
              return (
                <TeamWrapper active={d.active} key={d.dataAttribute}>
                  <TeamRow key={d.dataAttribute} stripe={index % 2 === 1}>
                    <StatLabel>{d.label}</StatLabel>
                    <StatValue>
                      {labelFormats[d.valueFormat](team[d.dataAttribute])}
                    </StatValue>
                    <StatValue>{`${labelFormats[d.valueFormat](
                      averageData[d.dataAttribute]
                    )}`}</StatValue>
                    <IconWrapper
                      size={30}
                      onClick={() => handleShowHideInformation(d.dataAttribute)}
                    >
                      {d.active ? <LessIcon /> : <MoreIcon />}
                    </IconWrapper>
                  </TeamRow>
                  {d.active && (
                    <DataAttributePanel
                      teams={teams}
                      team={team}
                      teamData={teamData}
                      competitions={competitions}
                      leagues={leagues}
                      dataAttributeObject={d}
                      averageData={averageData}
                      handleShowHideInformation={handleShowHideInformation}
                    />
                  )}
                </TeamWrapper>
              );
            })}
          </Table>
          {teamData && (
            <Section>
              <TeamPlaylistPanel
                team={team}
                filterCompetitionId={
                  competitions.length === 1
                    ? competitions[0].competitionId
                    : null
                }
              />
            </Section>
          )}
          {teamData && (
            <Section>
              <SectionTitle>Matches</SectionTitle>
              {teamData.matches
                .reduce((acc, val) => {
                  return acc.includes(val.competitionId)
                    ? acc
                    : [...acc, val.competitionId];
                }, [])
                .map((competitionId) => {
                  const competition = competitions.find(
                    (c) => c.competitionId === competitionId
                  );
                  const matches = teamData.matches.filter(
                    (m) => m.competitionId === competitionId
                  );
                  return (
                    <TeamCompetitionMatches
                      key={competitionId}
                      competition={competition}
                      teams={teams}
                      matches={matches}
                      team={team}
                    />
                  );
                })}
            </Section>
          )}
          {true && teamData && (
            <Section>
              <SectionTitle>Players</SectionTitle>
              <PlayersTable
                players={teamData.players}
                hidePlaylistLinks={true}
                teams={teams}
              />
            </Section>
          )}
          {!teamData && (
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
        </InnerContainer>
      </CustomScrollContainer>
    </Container>
  );
};

export default TeamPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  width: 100%;
  color: white;
  position: relative;
  padding-top: 10px;
  height: calc(100% - 11px);
  background-color: ${(props) => props.theme.colours.darkAccentBackground};
`;

const InnerContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  padding-right: 10px;
`;

const CloseIconWrapper = styled(IconWrapper)`
  position: absolute;
  top: 0;
  right: 10px;
  z-index: 100000;
  background-color: ${(props) => props.theme.colours.blackOpacity80};
  border-radius: 50%;
  display: flex;
  cursor: pointer;
  @media (min-width: 820px) {
    display: none;
  }
`;

const TeamWrapper = styled.div`
  display: flex;
  flex-direction: column;
  border: ${(props) =>
    props.active
      ? `1px solid ${props.theme.colours.whiteOpacity20}`
      : "1px solid transparent"};
`;

const SmallTeam = styled.div`
  display: flex;
  width: 100%;
  justify-content: center;
  padding-right: 10px;
`;

const StatWrapper = styled.div`
  display: flex;
  padding: 5px;
  flex: 1;
  justify-content: center;
  font-size: 22px;
`;

const StatLabel = styled.div`
  display: flex;
  flex-direction: column;
  width: 75%;
  text-align: left;
`;

const StatValue = styled.div`
  display: flex;
  flex-direction: column;
  width: 70px;
  text-align: left;
`;

const TeamHeader = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  margin: 0 auto;
  font-size: 24px;
  padding: 3px;
  position: relative;
  background-color: ${(props) => props.backgroundColor};
`;

const HeaderTeam = styled.div`
  display: flex;
  align-items: center;
  margin: 0 auto;
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  padding-top: 10px;
`;

const SectionTitle = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  margin: 5px auto 5px auto;
  font-size: 22px;
`;

const Table = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const TeamRow = styled.div`
  display: flex;
  background-color: ${(props) =>
    props.stripe
      ? props.theme.colours.blackOpacity20
      : props.theme.colours.blackOpacity40};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 5px;
  align-items: center;
`;

const CentreWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
`;

const TeamName = styled.div`
  display: flex;
  margin-left: 5px;
`;
