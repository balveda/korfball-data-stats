import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { VideoLibrary as PlaylistIcon } from "@styled-icons/material/VideoLibrary";
import { PlayCircleOutline as PlayIcon } from "@styled-icons/material/PlayCircleOutline";
import { Assessment as StatsIcon } from "@styled-icons/material/Assessment";
import { MicNone as MicIcon } from "@styled-icons/material/MicNone";

import MatchDate from "./MatchDate";
import IconWrapper from "./common/IconWrapper";
import SpriteIcon from "./common/SpriteIcon";

const MatchesListWithImage = ({ matches, teams, competitions, listIndex }) => {
  if (!matches) return null;
  const imageHeight = 130;
  const imageWidth = (imageHeight * 800) / 450;
  return (
    <Container>
      {matches.map((match, index) => {
        const competition = competitions.find(
          (c) => c.competitionId === match.competitionId
        );
        const homeTeam = teams.find((t) => t.wkTeamId === match.wkHomeTeamId);
        const awayTeam = teams.find((t) => t.wkTeamId === match.wkAwayTeamId);
        return (
          <PanelBody key={match.matchId}>
            <MatchRow
              stripe={
                listIndex || listIndex === 0
                  ? listIndex % 2 === 0
                  : index % 2 === 0
              }
            >
              <ImageWrapperLink to={`/match-view/${match.matchId}`}>
                <Image
                  src={
                    competition.useYouTubeThumbnails && match.youtubeThumbnail
                      ? match.youtubeThumbnail
                      : match.hasMatchImage
                      ? `${process.env.REACT_APP_AMAZON_IMAGES_URI}images/matches/small/${match.wkMatchId}.jpg`
                      : match.youtubeThumbnail
                      ? match.youtubeThumbnail
                      : null
                  }
                  height={imageHeight}
                  width={imageWidth}
                  alt={`${match.homeTeam} vs ${match.awayTeam}`}
                  title={`${match.homeTeam} vs ${match.awayTeam}`}
                />
                <PlayIconOverlay>
                  <IconWrapper size={50}>
                    <PlayIcon />
                  </IconWrapper>
                </PlayIconOverlay>
              </ImageWrapperLink>
              <MatchInfo>
                <MatchTitleSection>
                  <LeftTeam>
                    <SpriteIcon item={homeTeam} height={16} />
                    <TeamDiv left>{homeTeam.teamName}</TeamDiv>
                    <ScoreDiv left>{match.homeScore}</ScoreDiv>
                  </LeftTeam>
                  <CenterHyphen>-</CenterHyphen>
                  <RightTeam>
                    <ScoreDiv right>{match.awayScore}</ScoreDiv>
                    <TeamDiv>{awayTeam.teamName}</TeamDiv>
                    <SpriteIcon item={awayTeam} height={16} />
                  </RightTeam>
                </MatchTitleSection>
                <MatchDetail>
                  <DetailRow>
                    <SpriteIcon item={competition} height={15} />
                    <CompetitionTitle
                      to={`/competition/${competition.competitionId}`}
                    >
                      {competition.competitionTitle}
                    </CompetitionTitle>
                  </DetailRow>
                  <DetailRow>
                    <MatchDate match={match} />
                  </DetailRow>
                  <MatchLinks>
                    <Link
                      to={`/match-view/${match.matchId}`}
                      style={{ textDecoration: "none" }}
                    >
                      <MetaButton colour={competition.colour}>
                        <IconWrapper size={22}>
                          <PlayIcon />
                        </IconWrapper>
                        <ButtonText>View</ButtonText>
                      </MetaButton>
                    </Link>
                    {competition.leagueId === "wk" && (
                      <Link
                        to={`/commentary-match/${match.wkMatchId}`}
                        style={{ textDecoration: "none" }}
                      >
                        <MetaButton colour={competition.colour}>
                          <IconWrapper size={22}>
                            <MicIcon />
                          </IconWrapper>
                          <ButtonText>Commentary</ButtonText>
                        </MetaButton>
                      </Link>
                    )}
                    <Link
                      to={`/match-playlists/${match.matchId}`}
                      style={{ textDecoration: "none" }}
                    >
                      <MetaButton colour={competition.colour}>
                        <IconWrapper size={22}>
                          <PlaylistIcon />
                        </IconWrapper>
                        <ButtonText>Playlists</ButtonText>
                      </MetaButton>
                    </Link>{" "}
                    <Link
                      to={`/match-statistics/${match.matchId}`}
                      style={{ textDecoration: "none" }}
                    >
                      <MetaButton colour={competition.colour}>
                        <IconWrapper size={22}>
                          <StatsIcon />
                        </IconWrapper>
                        <ButtonText>Statistics</ButtonText>
                      </MetaButton>
                    </Link>
                  </MatchLinks>
                </MatchDetail>
              </MatchInfo>
            </MatchRow>
          </PanelBody>
        );
      })}
    </Container>
  );
};

export default MatchesListWithImage;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const MatchRow = styled.div`
  display: flex;
  padding: 5px;
  background-color: ${(props) =>
    props.stripe
      ? props.theme.colours.rowBackgroundStripe
      : props.theme.colours.rowBackground};
  border-bottom: 1px solid ${(props) => props.theme.colours.whiteOpacity10};
`;

const MatchDetail = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  padding-top: 5px;
`;

const CenterHyphen = styled.div`
  display: flex;
  margin-left: 6px;
`;

const MatchLinks = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  margin-top: auto;
  font-size: 16px;
  justify-content: center;
  @media (${(props) => props.theme.device.laptop}) {
    flex-direction: row;
    justify-content: space-between;
  }
`;

const PanelBody = styled.div`
  display: flex;
  flex-direction: column;
`;

const DetailRow = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  opacity: 0.9;
  justify-content: center;
`;

const MatchInfo = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const MatchTitleSection = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  font-size: 16px;
  align-items: center;
  @media (${(props) => props.theme.device.laptop}) {
    font-size: 24px;
  }
`;

const LeftTeam = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  margin-right: 2px;
`;

const RightTeam = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  margin-left: 2px;
`;

const TeamDiv = styled.div`
  text-align: ${(props) => (props.left ? "left" : "right")};
  margin-right: ${(props) => (props.left ? "" : "5px")};
  padding-left: 5px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
`;

const ScoreDiv = styled.div`
  width: 20px;
  text-align: ${(props) => (props.left ? "left" : "right")};
  margin-left: ${(props) => (props.left ? "auto" : "5px")};
  margin-right: ${(props) => (props.right ? "auto" : "5px")};
`;

const Image = styled.img`
  display: flex;
  margin-right: 10px;
`;

const ImageWrapperLink = styled(Link)`
  display: none;
  position: relative;
  cursor: pointer;
  color: white;
  @media (${(props) => props.theme.device.laptop}) {
    display: flex;
  }
`;

const PlayIconOverlay = styled.div`
  display: flex;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-25px, -25px);
  cursor: pointer;
  border-radius: 50%;
  background-color: ${(props) => props.theme.colours.blackOpacity20};
`;

const MetaButton = styled.div`
  display: flex;
  align-items: center;
  font-weight: 700;
  text-transform: uppercase;
  padding: 4px;
  border-radius: 5px;
  margin: 4px;
  opacity: 0.7;
  cursor: pointer;
  border: 1px solid transparent;
  color: ${(props) => props.theme.colours.mainColour};
  text-decoration: none;
  &:hover {
    border-color: ${(props) => props.theme.colours.whiteOpacity80};
  }
  justify-content: center;
`;

const ButtonText = styled.div``;

const CompetitionTitle = styled(Link)`
  display: flex;
  font-size: 14px;
  color: white;
  margin-left: 5px;
  text-decoration: none;
  white-space: nowrap;
  &:hover,
  &:active {
    text-decoration: underline;
    outline: none;
  }
`;
