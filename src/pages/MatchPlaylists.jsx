import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Audio } from "react-loader-spinner";

import { PlayCircleOutline as PlayIcon } from "@styled-icons/material/PlayCircleOutline";
import { ExpandMore as ShowMoreIcon } from "@styled-icons/material/ExpandMore";
import { ExpandLess as ShowLessIcon } from "@styled-icons/material/ExpandLess";
import { Assessment as StatsIcon } from "@styled-icons/material/Assessment";

import useFetch from "../hooks/useFetch";

import SEO from "./../components/common/HelmetSEO";
import IconWrapper from "../components/common/IconWrapper";
import MetaPlaylistLinks from "../components/MetaPlaylistLinks";
import CompetitionHeader from "../components/common/CompetitionHeader";

import PlayersLinkTable from "../components/PlayersLinkTable";
import PlaylistSummaryLinkPanel from "../components/PlaylistSummaryLinkPanel";
import MatchDate from "../components/MatchDate";
import { metaPlaylists } from "../data/playlists";

import SpriteIcon from "../components/common/SpriteIcon";

import { convertToMinutes } from "../utils/formatText";

import { getUpdatedTeams } from "../utils/teamsFunctions";
import { getUpdatedPlayers } from "../utils/playersFunctions";

const MatchPlaylists = () => {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const [teams, setTeams] = useState();
  const [match, setMatch] = useState();
  const [allActions, setAllActions] = useState([]);
  const [competition, setCompetition] = useState();
  const [players, setPlayers] = useState();
  const { response } = useFetch(`/api/match/view/${matchId}`);

  const [sections, setSections] = useState([
    { section: "matchStats", label: "Match statistics", active: true },
    { section: "players", label: "Players", active: true },
  ]);

  useEffect(() => {
    if (response && response.error) {
      navigate("/page-not-found");
      return;
    }
    if (response && !match) {
      const { actions, match } = response;
      setTeams(getUpdatedTeams({ teams: response.teams, actions }));
      setCompetition(response.competition);
      setPlayers(
        getUpdatedPlayers({
          players: response.players,
          actions: actions,
          allActions: actions,
        })
      );
      setMatch(match);
      setAllActions(actions);
    }
  }, [match, navigate, response]);

  const homeTeam = teams
    ? teams.find((t) =>
        t.wkTeamId
          ? t.wkTeamId === match.wkHomeTeamId
          : t.teamId === match.homeTeamId
      )
    : null;
  const awayTeam = teams
    ? teams.find((t) =>
        t.wkTeamId
          ? t.wkTeamId === match.wkAwayTeamId
          : t.teamId === match.awayTeamId
      )
    : null;
  const statsSectionObject = sections.find((s) => s.section === "matchStats");
  const playersSectionObject = sections.find((s) => s.section === "players");
  const handleSectionClick = (section) => {
    setSections(
      sections.map((s) => {
        if (s.section === section) {
          s.active = !s.active;
        }
        return s;
      })
    );
  };

  return (
    <Container>
      {!match && (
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
      {competition && <CompetitionHeader competition={competition} />}

      {match && (
        <MatchWrapper
          backgroundImage={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/matches/${match.wkMatchId}.jpg`}
        >
          <SEO
            title={match.matchName}
            description={match.matchDescription}
            url={window.document.location}
          />
          <SectionRow>
            <SectionTitle>Playlists</SectionTitle>
            <MetaPlaylistLinks
              metaPlaylists={metaPlaylists}
              match={match}
              allActions={allActions}
            />
          </SectionRow>
          <ItemTitle>
            <SpriteIcon item={homeTeam} height={24} />
            <MatchName>
              {`${
                homeTeam.teamNameLong
                  ? homeTeam.teamNameLong
                  : homeTeam.teamName
              } - ${
                awayTeam.teamNameLong
                  ? awayTeam.teamNameLong
                  : awayTeam.teamName
              }`}
            </MatchName>
            <SpriteIcon item={awayTeam} height={24} />
          </ItemTitle>
          <DetailRow>
            <MatchDate match={match} />
          </DetailRow>
          <PlayButtons>
            <PlayOptionWrapper to={`/match-view/${match.matchId}`}>
              <IconWrapper size={50}>
                <PlayIcon />
              </IconWrapper>
              <OptionSection>
                <OptionText>Play from start of match</OptionText>
                <OptionSubText>{`Time on video: ${convertToMinutes(
                  match.playlistInformation[0].videoTime
                )}`}</OptionSubText>
              </OptionSection>
            </PlayOptionWrapper>
            <PlayOptionWrapper
              to={`/match-view/${match.matchId}?skipMode=true`}
            >
              <IconWrapper size={50}>
                <PlayIcon />
              </IconWrapper>
              <OptionSection>
                <OptionText>Play and skip when match is stopped</OptionText>
                <OptionSubText>{`Match time: ${convertToMinutes(
                  match.playlistInformation[0].matchTime
                )}`}</OptionSubText>
              </OptionSection>
            </PlayOptionWrapper>
            <PlayOptionWrapper to={`/match-statistics/${match.matchId}`}>
              <IconWrapper size={50}>
                <StatsIcon />
              </IconWrapper>
              <OptionSection>
                <OptionText>View match statistics</OptionText>
                <OptionSubText>{`Filter sections of the match`}</OptionSubText>
              </OptionSection>
            </PlayOptionWrapper>
          </PlayButtons>
          <SectionRow>
            <SectionTitle onClick={() => handleSectionClick("matchStats")}>
              {statsSectionObject.label}
            </SectionTitle>
            <SectionIconWrapper
              size={32}
              onClick={() => handleSectionClick("matchStats")}
            >
              {statsSectionObject.active ? <ShowLessIcon /> : <ShowMoreIcon />}
            </SectionIconWrapper>
          </SectionRow>
          {statsSectionObject.active && (
            <PlaylistSummaryLinkPanel
              match={match}
              teams={[homeTeam, awayTeam]}
            />
          )}

          <SectionRow>
            <SectionTitle onClick={() => handleSectionClick("players")}>
              {playersSectionObject.label}
            </SectionTitle>
            <SectionIconWrapper
              size={32}
              onClick={() => handleSectionClick("players")}
            >
              {playersSectionObject.active ? (
                <ShowLessIcon />
              ) : (
                <ShowMoreIcon />
              )}
            </SectionIconWrapper>
          </SectionRow>

          {playersSectionObject.active && (
            <PlayersLinkTable players={players} teams={teams} match={match} />
          )}
        </MatchWrapper>
      )}
    </Container>
  );
};

export default MatchPlaylists;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: auto;
  padding: 80px 5px 5px 5px;
  min-height: calc(100vh - 50px);
  background-color: ${(props) => props.theme.colours.whiteOpacity5};
  @media (${(props) => props.theme.device.laptop}) {
    padding: 80px 5px 5px 5px;
  }
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  width: 100%;
  margin: 0 auto;
`;

const MatchWrapper = styled.div`
  display: flex;
  flex-direction: column;
  background-image: linear-gradient(rgba(0, 0, 0, 0.9), rgba(0, 0, 0, 0.9)),
    url(${(props) => props.backgroundImage});
  background-repeat: no-repeat;
  background-size: contain;
`;

const DetailRow = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
`;

const PlayButtons = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-size: 16px;
  margin-top: 5px;
  flex-wrap: wrap;
  justify-content: space-between;
  padding: 5px 10px;
  @media (min-width: 768px) {
    flex-direction: row;
  }
`;

const SectionIconWrapper = styled(IconWrapper)`
  margin-left: 5px;
  padding-bottom: 5px;
`;

const SectionRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  font-size: 16px;
  margin-top: 5px;
  flex-wrap: wrap;
  justify-content: flex-start;
  padding: 5px 10px;
  align-items: center;
`;

const OptionSection = styled.div`
  display: flex;
  width: 100%;
  align-items: flex-start;
  flex-direction: column;
`;

const OptionText = styled.div`
  display: flex;
`;

const OptionSubText = styled.div`
  display: flex;
  font-size: 14px;
`;

const PlayOptionWrapper = styled(Link)`
  display: flex;
  flex-direction: row;
  text-decoration: none;
  cursor: pointer;
  margin: 5px;
  opacity: ${(props) => (props.active ? 1 : 0.6)};
  &:hover {
    opacity: ${(props) => (props.active ? 0.8 : 0.9)};
  }
  border: 1px solid
    ${(props) =>
      props.active
        ? props.theme.colours.whiteOpacity80
        : props.theme.colours.whiteOpacity60};
  border-radius: 7px;
  color: ${(props) => props.theme.colours.whiteOpacity80};
  align-items: center;
  padding-right: 5px;
`;

const MatchName = styled.div`
  font-size: 11px;
  display: flex;
  flex: 1;
  justify-content: center;
  text-decoration: none;
  line-height: 1.3em;
  letter-spacing: 1px;
  font-size: 18px;
  margin: 0 10px;
  font-size: 32px;
`;

const SectionTitle = styled.div`
  font-size: 11px;
  display: flex;
  line-height: 1.3em;
  letter-spacing: 1px;
  font-size: 18px;
  padding-left: 10px;
  cursor: pointer;
`;

const ItemTitle = styled.div`
  display: flex;
  flex-direction: row;
  margin: 0 auto;
  align-items: center;
  padding: 3px;
  color: white;
  font-size: 52px;
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;
