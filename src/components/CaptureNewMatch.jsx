import React, { useState, useEffect } from "react";
import styled from "styled-components";

import { useAsync } from "../hooks/useAsync";
import { client } from "../api/api-client";

import CaptureCompetition from "./CaptureCompetition";
import CaptureCompetitionMatches from "./CaptureCompetitionMatches";
import ListSelector from "./common/ListSelector";
import CreateMatchFromPasteData from "./common/CreateMatchFromPasteData"; // not implemented

const CaptureNewMatch = ({ createMatchFromWK }) => {
  const { run } = useAsync();
  const [competitions, setCompetitions] = useState([]);
  const [teams, setTeams] = useState([]);
  const [teamId, setTeamId] = useState();
  const [teamMatches, setTeamMatches] = useState();
  const [teamCompetitions, setTeamCompetitions] = useState([]);
  const [competitionId, setCompetitionId] = useState();

  useEffect(() => {
    run(client("/api/captureNewMatch/competitions")).then((data) => {
      const { competitions, wkTeams } = data;
      setCompetitions(competitions);
      setTeams(wkTeams);
    });
  }, [run]);

  useEffect(() => {
    if (teamId && !teamMatches) {
      run(client(`/api/captureNewMatch/teamMatches/${teamId}`)).then((data) => {
        const teamCompetitionIds = data.teamMatches.map((t) => t.competitionId);
        setTeamCompetitions(
          competitions.filter((c) =>
            teamCompetitionIds.includes(c.competitionId)
          )
        );
        const currentTeamIds = teams.map((t) => t.teamId);
        setTeams((state) => [
          ...state,
          ...data.wkTeams.filter((t) => !currentTeamIds.includes(t.teamId)),
        ]);
        setTeamMatches(data.teamMatches);
      });
    }
  }, [competitions, run, teamId, teamMatches, teams]);

  const handleCompetitionChange = (competition) => {
    if (competition) {
      if (competition.competitionId !== competitionId) {
        setCompetitionId(competition.competitionId);
        setTeamId(null);
        setTeamMatches([]);
        setTeamCompetitions([]);
      }
    } else {
      setCompetitionId(null);
    }
  };

  const handleTeamChange = (team) => {
    if (team) {
      if (team.teamId !== teamId) {
        setTeamId(team.teamId);
        setTeamMatches(null);
        setCompetitionId(null);
      }
    } else {
      setTeamId(null);
      setTeamMatches(null);
      setTeamCompetitions(null);
    }
  };

  return (
    <Container>
      {!competitionId && (
        <SelectRow>
          <ListSelector
            items={teams}
            itemKey="teamId"
            valueKey="teamName"
            width={500}
            placeholder="Search for team"
            onChange={handleTeamChange}
            idRef="team"
          />
        </SelectRow>
      )}
      {!teamId && (
        <SelectRow>
          <ListSelector
            items={competitions}
            itemKey="competitionId"
            valueKey="competitionTitle"
            width={500}
            placeholder="Or search for competition"
            onChange={handleCompetitionChange}
            idRef="competition"
          />
        </SelectRow>
      )}
      {competitionId && (
        <CaptureCompetition
          competitionId={competitionId}
          competitions={competitions}
          createMatchFromWK={createMatchFromWK}
        />
      )}
      {teamMatches &&
        teamCompetitions &&
        teamCompetitions.map((competition) => {
          return (
            <CaptureCompetitionMatches
              key={competition.competitionId}
              competitions={[competition]}
              matches={teamMatches.filter(
                (m) => m.competitionId === competition.competitionId
              )}
              teams={teams}
              createMatchFromWK={createMatchFromWK}
            />
          );
        })}
      {!teamMatches && false && <CreateMatchFromPasteData />}
    </Container>
  );
};

export default CaptureNewMatch;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const SelectRow = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  font-size: 22px;
  align-items: center;
  padding: 5px;
  justify-content: center;
  margin-top: 10px;
  margin-bottom: 10px;
  @media (min-width: 820px) {
    flex-direction: row;
    width: auto;
  }
`;
