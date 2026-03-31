import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { SlowMotionVideo as HighlightsIcon } from "@styled-icons/material/SlowMotionVideo";
import { PlayCircleOutline as PlayIcon } from "@styled-icons/material/PlayCircleOutline";
import { VideoLibrary as PlaylistIcon } from "@styled-icons/material/VideoLibrary";
import { Assessment as StatsIcon } from "@styled-icons/material/Assessment";

import IconWrapper from "./IconWrapper";
import SpriteIcon from "./SpriteIcon";

const MatchCard = ({ competition, match, teams, showCompetition = true }) => {
  const homeTeam = teams.find(
    (t) => t.teamId === match.wkHomeTeamId || t.teamId === match.homeTeamId
  );
  const awayTeam = teams.find(
    (t) => t.teamId === match.wkAwayTeamId || t.teamId === match.awayTeamId
  );
  if (!homeTeam || !awayTeam) return <></>;
  return (
    <Container data-test-id="matchCard">
      <ImageContainer
        src={
          competition.useYouTubeThumbnails && match.youtubeThumbnail
            ? match.youtubeThumbnail
            : match.hasMatchImage
            ? `${process.env.REACT_APP_AMAZON_IMAGES_URI}images/matches/small/${match.wkMatchId}.jpg`
            : match.youtubeThumbnail
            ? match.youtubeThumbnail
            : null
        }
      />
      <ImageOverlay>
        <CardTop>
          <SpriteIcon item={homeTeam} height={18} />
          <SectionTitle>
            {`${
              homeTeam.teamNameLong ? homeTeam.teamNameLong : homeTeam.teamName
            } - ${
              awayTeam.teamNameLong ? awayTeam.teamNameLong : awayTeam.teamName
            }`}
          </SectionTitle>
          <SpriteIcon item={awayTeam} height={18} />
        </CardTop>
        <ActionButtons>
          <SectionRow flex={1}>
            <Link
              to={`/match-view/${match.matchId}`}
              style={{ textDecoration: "none" }}
            >
              <ButtonLink colour={competition.colour}>
                <ButtonIconWrapper size={22}>
                  <PlayIcon />
                </ButtonIconWrapper>
                <ButtonText>Play</ButtonText>
              </ButtonLink>
            </Link>
          </SectionRow>
          <SectionRow flex={1}>
            <Link
              to={`/match-view/${match.matchId}?metaPlaylist=highlights`}
              style={{ textDecoration: "none" }}
            >
              <ButtonLink colour={competition.colour}>
                <ButtonIconWrapper size={22}>
                  <HighlightsIcon />
                </ButtonIconWrapper>
                <ButtonText>Highlights</ButtonText>
              </ButtonLink>
            </Link>
          </SectionRow>
          <SectionRow flex={1}>
            <Link
              to={`/match-statistics/${match.matchId}`}
              style={{ textDecoration: "none" }}
            >
              <ButtonLink colour={competition.colour}>
                <ButtonIconWrapper size={22}>
                  <StatsIcon />
                </ButtonIconWrapper>
                <ButtonText>Statistics</ButtonText>
              </ButtonLink>
            </Link>
          </SectionRow>

          <SectionRow flex={1}>
            <Link
              to={`/match-playlists/${match.matchId}`}
              style={{ textDecoration: "none" }}
            >
              <ButtonLink colour={competition.colour}>
                <ButtonIconWrapper size={22}>
                  <PlaylistIcon />
                </ButtonIconWrapper>
                <ButtonText>Playlists</ButtonText>
              </ButtonLink>
            </Link>
          </SectionRow>
        </ActionButtons>
      </ImageOverlay>

      {showCompetition && (
        <CardBottom colour={competition.colour}>
          <SpriteIcon item={competition} height={20} />
          <CompetitionTitle to={`/competition/${competition.competitionId}`}>
            {competition.competitionTitle}
          </CompetitionTitle>
        </CardBottom>
      )}
    </Container>
  );
};

export default MatchCard;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  box-shadow: 0 4px 6px 0 hsla(0, 0%, 0%, 0.5);
  border-radius: 5px;
  margin-bottom: 5px;
  cursor: default;
  padding: 5px;
  position: relative;
  margin: 0 auto;
`;

const ImageContainer = styled.img`
  display: flex;
  width: 100%;
  aspect-ratio: 800 / 450;
`;

const ImageOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
`;

const ActionButtons = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  opacity: 1;
  margin: 0 auto;
  @media (${(props) => props.theme.device.laptop}) {
    opacity: 0;
    margin: 0 auto;
  }
  @media (max-width: 870px) {
    margin: auto;
  }
  ${Container}:hover & {
    opacity: 1;
  }
  transition: all 0.2s;
  padding-bottom: 20px;
`;

const ButtonIconWrapper = styled(IconWrapper)`
  margin-right: 5px;
  cursor: pointer;
`;

const ButtonLink = styled.div`
  display: flex;
  align-items: center;
  font-weight: 700;
  text-transform: uppercase;
  padding: 0 4px;
  border-radius: 5px;
  cursor: pointer;
  border: 1px solid transparent;
  color: white;
  background-color: ${(props) => props.theme.colours.blackOpacity80};
  @media (${(props) => props.theme.device.laptop}) {
    display: flex;
    justify-content: space-between;
    flex-direction: row;
  }

  text-decoration: none;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
    text-decoration: none;
    background-color: ${(props) => props.theme.colours.blackOpacity80};
  }
  margin: auto;
`;

const ButtonText = styled.div`
  display: flex;
  font-size: 16px;
  margin: 3px;
  @media (${(props) => props.theme.device.laptop}) {
    font-size: 12px;
    margin: 5px;
  }
  @media (${(props) => props.theme.device.mobileL}) {
    font-size: 12px;
    margin: 1px;
  }
  @media (max-width: 590px) {
    font-size: 20px;
    margin: 8px;
  }
`;

const SectionTitle = styled.span`
  display: flex;
  flex: 1;
  justify-content: center;
  text-decoration: none;
  line-height: 1.3em;
  letter-spacing: 1px;
  font-size: 12px;
`;

const SectionRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  text-align: center;
  align-items: center;
  justify-content: center;
  margin: 2px 0;
  flex: ${(props) => props.flex};
`;

const CardTop = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  align-items: center;
  padding: 8px 5px;
  font-size: 18px;
  border-top-left-radius: 5px;
  border-top-right-radius: 5px;
  background-color: ${(props) => props.theme.colours.blackOpacity80};
  ${Container}:hover & {
    background-color: ${(props) => props.theme.colours.blackOpacity90};
  }
`;

const CardBottom = styled.div`
  display: flex;
  flex-direction: row;
  background-color: ${(props) => props.colour};
  align-items: center;
  height: 30px;
  padding-left: 5px;
  color: ${(props) => props.textColour};
  border-bottom-left-radius: 5px;
  border-bottom-right-radius: 5px;
  width: 100%;
`;

const CompetitionTitle = styled(Link)`
  display: flex;
  font-size: 12px;
  padding-left: 5px;
  color: white;
  text-decoration: none;
  &:hover,
  &:active {
    text-decoration: underline;
    outline: none;
  }
`;
