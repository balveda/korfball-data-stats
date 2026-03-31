import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { Link, useNavigate } from "react-router-dom";
import CountUp from "react-countup";

import useFetch from "../hooks/useFetch";
import FeaturedPlayersWithImage from "../components/FeaturedPlayersWithImage";
import FeaturedCompetition from "../components/FeaturedCompetition";

import Matches from "./Matches";
import SearchPlayersWidget from "./../components/common/SearchPlayersWidget";

import CustomIcon from "./../components/common/CustomIcon";

const Home = () => {
  const navigate = useNavigate();
  const [players, setPlayers] = useState();
  const [teams, setTeams] = useState();
  const [databaseSummary, setDatabaseSummary] = useState();
  const [featuredCompetition, setFeaturedCompetition] = useState();
  const { response } = useFetch("/api/home");

  useEffect(() => {
    if (response) {
      setTeams(response.teams);
      setPlayers(response.players);
      setDatabaseSummary(response.databaseSummary);
      setFeaturedCompetition(response.featuredCompetition);
    }
  }, [response]);

  const { uniquePlayers, matchesWithStats, numberOfAttacks, goals, shots } =
    databaseSummary ? databaseSummary : {};

  const featuredPlayersTitle = databaseSummary
    ? `${uniquePlayers} players from ${databaseSummary.numberOfTeams} teams`
    : ``;

  const handlePlayerChange = (player) => {
    navigate(`/player/${player.playerUrl}`);
  };

  const DotsOrCountUp = ({ start, end }) => {
    return (
      <CountUpWrapper>
        {end ? (
          <CountUp start={start} end={end} duration={1} separator="," />
        ) : (
          <Dots />
        )}
      </CountUpWrapper>
    );
  };
  return (
    <Container>
      <MainImageContainer
        backgroundImage={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/TheAhoy.jpg`}
      >
        <HeaderText>A better way to enjoy korfball</HeaderText>
        <HeroList>
          <InnerHero>
            <ListItem>
              <IconWrapper>
                <CustomIcon size={32} iconType="playlistIcon" />
              </IconWrapper>
              <DotsOrCountUp start={10} end={matchesWithStats} />
              <ListItemText>
                {`matches`}
                <HideWhenSmall>with one-click playlists</HideWhenSmall>
              </ListItemText>
            </ListItem>
            <ListItemWhenBig>
              <IconWrapper>
                <CustomIcon size={32} iconType="statsIcon" />
              </IconWrapper>
              <DotsOrCountUp start={2000} end={numberOfAttacks} />
              <ListItemText>attacks,</ListItemText>
              <DotsOrCountUp start={1000} end={shots} />
              <ListItemText>shots,</ListItemText>
              <DotsOrCountUp start={2000} end={goals} />
              <ListItemText>goals</ListItemText>
            </ListItemWhenBig>
            <ListItemWhenSmall>
              <IconWrapper>
                <CustomIcon size={32} iconType="ballOver" />
              </IconWrapper>
              <DotsOrCountUp start={2000} end={numberOfAttacks} />
              <ListItemText>attacks</ListItemText>
            </ListItemWhenSmall>
            <ListItemWhenSmall>
              <IconWrapper moveDown={true}>
                <CustomIcon size={32} iconType="missedShot" fill="gray" />
              </IconWrapper>
              <DotsOrCountUp start={1000} end={shots} />
              <ListItemText>shots</ListItemText>
            </ListItemWhenSmall>
            <ListItemWhenSmall>
              <IconWrapper moveDown={true}>
                <CustomIcon size={32} iconType="shot" />
              </IconWrapper>
              <DotsOrCountUp start={2000} end={goals} />
              <ListItemText>goals</ListItemText>
            </ListItemWhenSmall>
            <ListItem>
              <IconWrapper>
                <CustomIcon size={38} iconType="playersIcon" />
              </IconWrapper>
              <DotsOrCountUp start={500} end={uniquePlayers} />
              <ListItemText>
                players <HideWhenSmall>shots and goals playlists</HideWhenSmall>
              </ListItemText>
            </ListItem>
          </InnerHero>
        </HeroList>
        <HeroListCentered>
          <ListItemText>Coaches - Players - Fans - Commentators</ListItemText>
        </HeroListCentered>
      </MainImageContainer>
      {featuredCompetition && (
        <FeaturedCompetition competition={featuredCompetition} />
      )}

      <Section>
        <SectionHeader>
          <SectionTitle to={`/players`} style={{ textDecoration: "none" }}>
            {featuredPlayersTitle}
          </SectionTitle>
          <SearchPlayersWidget
            handlePlayerChange={handlePlayerChange}
            width={400}
          />
        </SectionHeader>
        <FeaturedPlayersWithImage
          players={players ? players.filter((p) => p.hasFeaturedImage) : null}
          teams={teams}
        />
      </Section>
      <Section>
        <MatchesWrapper>
          <Matches hideMatchViewOptions={true} limit={9} />
        </MatchesWrapper>{" "}
        <SectionTitle to={`/matches`} style={{ textDecoration: "none" }}>
          {`View ${matchesWithStats ? matchesWithStats : ""} matches`}
        </SectionTitle>
      </Section>
    </Container>
  );
};

export default Home;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  margin: 0 auto;
  min-height: calc(100vh - 50px);
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  width: 100%;
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.mainBackground};
  padding: 64px 0 5px 0;
  align-items: center;
  flex-grow: 1;
  @media (${(props) => props.theme.device.laptop}) {
    padding: 70px 0 5px 0;
  }
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: ${(props) => props.theme.colours.mainAccentBackground};
  border-radius: 5px;
  padding: 5px 0 0 0;
  box-shadow: 0 2px 3px 0 hsla(0, 0%, 0%, 0.3);
  margin-bottom: 20px;
  width: 100%;
`;

const SectionHeader = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 5px;
  justify-content: space-between;
  align-items: center;
  @media (${(props) => props.theme.device.laptop}) {
    flex-direction: row;
  }
`;

const SectionTitle = styled(Link)`
  display: flex;
  text-align: center;
  font-size: ${(props) => (props.makeSmaller ? "20px" : "26px")};
  font-weight: 600;
  user-select: none;
  padding: 5px 5px 10px 5px;
  color: ${(props) => props.theme.colours.mainColour};
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
`;

const MainImageContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  background-image: linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)),
    url(${(props) => props.backgroundImage});
  margin-bottom: 20px;
  align-items: center;
  justify-content: space-around;
`;

const HeaderText = styled.div`
  display: flex;
  font-size: 40px;
  padding: 0 5px;
  line-height: 1.3;
  z-index: 1;
  white-space: wrap;
  width: 100%;
  justify-content: center;
  text-align: center;
  margin-bottom: 5px;
  @media (${(props) => props.theme.device.laptop}) {
    white-space: nowrap;
    font-size: 52px;
    padding: 0 20px;
  }
  @media (${(props) => props.theme.device.tablet}) {
    font-size: 40px;
  }
`;

const HideWhenSmall = styled.div`
  display: none;
  margin-left: 10px;
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

const HeroList = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 32px;
  padding: 2px;
  border-radius: 10px;
  margin: 0 auto;
  margin-bottom: 5px;
  background-color: ${(props) => props.theme.colours.blackOpacity80};
  width: 80%;
  justify-content: center;
  @media (${(props) => props.theme.device.laptop}) {
    font-size: 38px;
    padding: 10px;
    white-space: nowrap;
  }
  @media (${(props) => props.theme.device.tablet}) {
    font-size: 28px;
    min-width: 80%;
    width: 80%;
  }
`;

const InnerHero = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  flex-shrink: 1;
  @media (${(props) => props.theme.device.tablet}) {
    width: 80%;
  }
`;

const HeroListCentered = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  text-align: center;
  align-items: center;
  font-size: 30px;
  padding: 10px;
  border-radius: 10px;
  width: 100%;
  background-color: ${(props) => props.theme.colours.blackOpacity80};
  @media (${(props) => props.theme.device.laptop}) {
    font-size: 38px;
  }
`;

const ListItem = styled.div`
  display: flex;
  align-items: center;
  margin: 10px 0;
  line-height: 1.2;
`;

const ListItemWhenBig = styled.div`
  display: none;
  align-items: center;
  margin: 10px 0;

  line-height: 1.2;
  @media (${(props) => props.theme.device.laptop}) {
    width: 80%;
  }
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;

const IconWrapper = styled.div`
  display: flex;
  margin-top: ${(props) => (props.moveDown ? "5px" : null)};
`;

const ListItemWhenSmall = styled.div`
  display: flex;
  align-items: center;
  margin: 10px 0;

  display: flex;
  line-height: 1.2;
  @media (${(props) => props.theme.device.laptop}) {
    width: 80%;
  }
  @media (${(props) => props.theme.device.tablet}) {
    display: none;
  }
`;

const CountUpWrapper = styled.div`
  display: flex;
  margin-left: 10px;
`;

const ListItemText = styled.div`
  display: flex;
  padding: 0 5px;
  margin-left: 5px;
  line-height: 1.5;
  white-space: wrap;
  @media (${(props) => props.theme.device.tablet}) {
    white-space: nowrap;
    line-height: 1.1;
  }
`;

const MatchesWrapper = styled.div`
  display: flex;
  width: 100%;
`;

const Dots = styled.span`
  &::after {
    display: inline-block;
    animation: ellipsis 1.25s infinite;
    content: ".";
    width: 1em;
    text-align: left;
  }
  @keyframes ellipsis {
    0% {
      content: ".";
    }
    33% {
      content: "..";
    }
    66% {
      content: "...";
    }
  }
`;
