import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { SlowMotionVideo as HighlightsIcon } from "@styled-icons/material/SlowMotionVideo";
import { FeaturedPlayList as PlaylistIcon } from "@styled-icons/material/FeaturedPlayList";

import IconWrapper from "./IconWrapper";
import SpriteIcon from "./SpriteIcon";

const CompetitionCard = ({ competition, featuredMatch, teams }) => {
  const homeTeam = teams.find((t) =>
    t.wkTeamId
      ? t.wkTeamId === featuredMatch.wkHomeTeamId
      : t.teamId === featuredMatch.homeTeamId
  );
  const awayTeam = teams.find((t) =>
    t.wkTeamId
      ? t.wkTeamId === featuredMatch.wkAwayTeamId
      : t.teamId === featuredMatch.awayTeamId
  );
  return (
    <Container>
      <CardHeader colour={competition.colour}>
        <SpriteIcon item={competition} height={24} />
        <CompetitionTitleLink
          to={`/competition/${competition.competitionId}`}
          style={{ textDecoration: "none" }}
        >
          {competition.competitionName}
        </CompetitionTitleLink>
      </CardHeader>

      <ImageWrapper>
        <ImageContainer
          src={
            competition.useYouTubeThumbnails && featuredMatch.youtubeThumbnail
              ? featuredMatch.youtubeThumbnail
              : featuredMatch.hasMatchImage
              ? `${process.env.REACT_APP_AMAZON_IMAGES_URI}images/matches/small/${featuredMatch.wkMatchId}.jpg`
              : featuredMatch.youtubeThumbnail
              ? featuredMatch.youtubeThumbnail
              : null
          }
        />
        <ImageOverlay>
          <CardTop>
            <SpriteIcon item={homeTeam} height={18} />
            <SectionTitle>
              {`${
                homeTeam.teamNameLong
                  ? homeTeam.teamNameLong
                  : homeTeam.teamName
              } - ${
                awayTeam.teamNameLong
                  ? awayTeam.teamNameLong
                  : awayTeam.teamName
              }`}
            </SectionTitle>
            <SpriteIcon item={awayTeam} height={18} />
          </CardTop>
          <ActionButtons>
            <SectionRow flex={1}>
              <Link
                to={`/match-view/${featuredMatch.matchId}?metaPlaylist=highlights`}
                style={{ textDecoration: "none" }}
              >
                <ButtonLink>
                  <ButtonIconWrapper>
                    <HighlightsIcon />
                  </ButtonIconWrapper>
                  <ButtonText>highlights</ButtonText>
                </ButtonLink>
              </Link>
            </SectionRow>
            <SectionRow flex={1}>
              <Link
                to={`/competition/${competition.competitionId}`}
                style={{ textDecoration: "none" }}
              >
                <ButtonLink>
                  <ButtonIconWrapper>
                    <PlaylistIcon />
                  </ButtonIconWrapper>
                  <ButtonText>view competition</ButtonText>
                </ButtonLink>
              </Link>
            </SectionRow>
          </ActionButtons>
        </ImageOverlay>
      </ImageWrapper>
    </Container>
  );
};

export default CompetitionCard;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  box-shadow: 0 4px 6px 0 hsla(0, 0%, 0%, 0.5);
  border-radius: 5px;
  margin-bottom: 5px;
  cursor: default;
  padding: 5px;
  margin: 0 auto;
`;

const ImageWrapper = styled.div`
  display: flex;
  width: 100%;
  position: relative;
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

const ImageContainer = styled.img`
  display: flex;
  width: 100%;
  aspect-ratio: 800 / 450;
`;

const CardHeader = styled.div`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100%;
  background-color: ${(props) => (props.colour ? props.colour : "#fff")};
  align-items: center;
  color: white;
  font-size: 14px;
  padding: 5px;
  border-radius: 5px 5px 0 0;
`;

const CompetitionTitleLink = styled(Link)`
  display: flex;
  cursor: pointer;
  color: white;
  &:hover {
    text-decoration: underline;
    color: white;
  }
`;

const ActionButtons = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  opacity: 1;
  margin: auto;
  padding-top: 5px;
  @media (${(props) => props.theme.device.laptop}) {
    opacity: 0;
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
  font-size: 10px;
  margin: 5px;
  @media (${(props) => props.theme.device.laptop}) {
    font-size: 14px;
    margin: 1px;
  }
  @media (${(props) => props.theme.device.mobileL}) {
    font-size: 12px;
    margin: 1px;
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
