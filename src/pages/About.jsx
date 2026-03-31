import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import FeatureExplorer from "../components/FeaturesExplorer/FeaturesExplorer";

const About = () => {
  return (
    <Container className="about-page">
      <SectionRow>
        <FeatureExplorer />
      </SectionRow>
      <SectionHeader>About korfball.io</SectionHeader>
      <Paragraph>
        korfball.io is a personal software project developed by korfballer and
        commentator Tom Brady. It is designed to make korfball videos more fun
        and informative for all korfball fans, players and coaches.
      </Paragraph>
      <SectionHeader>How korfball.io works</SectionHeader>
      <Paragraph>
        The matches that you see on the website have been tagged using a custom
        built web app that records all shots and other actions within the game.
        Each action has a timecode linking it to the video which allows for the
        creation of live statistics, enhanced navigation and advanced playlists.
        The data capture app is still in development but will hopefully be
        available for coaches to create their own statistics soon. If you would
        like more information{` `}
        <StyledLink to="/contact">contact us</StyledLink>.
      </Paragraph>
      <SectionHeader>Live statistics</SectionHeader>
      <Paragraph>
        When you view a match using korfball.io, you have access to live
        statistics which update automatically as the video plays. You can view
        the statistics using the LIVE STATS tab.
      </Paragraph>
      <SubHeader>Summary</SubHeader>
      <Paragraph>
        Compare team performance includes number of goals, shots, attacks as
        well as shot percentage and attack success percentage.
      </Paragraph>
      <Image
        src={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/pages/about/match-summary.jpg`}
        alt="match summary"
        title="match summary"
      />
      <SubHeader>Players</SubHeader>
      <Paragraph>
        You can filter the players by team and compare and sort player
        statistics. You can click on any player name and view more individual
        statistics.
      </Paragraph>
      <Image
        src={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/pages/about/player-table.jpg`}
        alt="players table"
        title="players table"
      />
      <SubHeader>Divisions</SubHeader>
      <Paragraph>
        You can view which players are currently in each division as well as
        division statistics. You can all explore player statistics specific to
        that division.
      </Paragraph>
      <Image
        src={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/pages/about/division-stats.jpg`}
        alt="division statistics"
        title="division statistics"
      />
      <SubHeader>Charts</SubHeader>
      <Paragraph>
        Dynamic charts of key team statistics from the match. The charts update
        automatically as the game progresses.
      </Paragraph>
      <Image
        src={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/pages/about/charts.jpg`}
        alt="charts example"
        title="charts example"
      />
      <SubHeader>Actions</SubHeader>
      <Paragraph>
        View individual actions as they occur. You can filter by team of action
        type and or view all actions in the feed. You can click on the play
        button of any action in the list and the video will skip to that action.
      </Paragraph>
      <Image
        src={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/pages/about/actions-table.jpg`}
        alt="actions table"
        title="actions table"
      />
      <SectionHeader>Playlists</SectionHeader>
      <Paragraph>
        There are several ways to filter the playlists. The resulting actions
        within the playlist will appear in the panel at the bottom. You can
        adjust the length of the playlist clips as well as skip backwards and
        forwards within the playlist.
      </Paragraph>
      <Image
        src={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/pages/about/playlist-settings.jpg`}
        alt="playlist settings"
        title="playlist settings"
      />
      <SubHeader>Shots</SubHeader>
      <Paragraph>
        Filter by team, divisions and other characteristics recorded about the
        shot.
      </Paragraph>
      <Image
        src={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/pages/about/shots-playlist-filters.jpg`}
        alt="shots playlist filters"
        title="shots playlist filters"
      />
      <SubHeader>Attacks</SubHeader>
      <Paragraph>
        Filter attacks to find the ones that are most interesting to you.
      </Paragraph>
      <Image
        src={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/pages/about/attacks-playlist-filters.jpg`}
        alt="attacks playlist filters"
        title="attacks playlist filters"
      />
      <SubHeader>Players</SubHeader>
      <Paragraph>
        Select players that you would like to add to the playlist.
      </Paragraph>
      <Image
        src={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/pages/about/select-players.jpg `}
        alt="select players"
        title="select players"
      />
      <Paragraph>
        Once selected you can choose to view each player&apos;s shots,
        collections and assists.
      </Paragraph>
      <Image
        src={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/pages/about/players-playlist-filters.jpg`}
        alt="players playlist filters"
        title="players playlist filters"
      />
      <SubHeader>Preset highlights</SubHeader>
      <Paragraph>
        Start the playlist and sit back and enjoy the show. All playlists are
        generated automatically from the data captured.
      </Paragraph>
      <Image
        src={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/pages/about/highlights-playlist-filters.jpg`}
        alt="highlights playlist filters"
        title="highlights playlist filters"
      />
      <SectionHeader>Match navigation</SectionHeader>
      <Paragraph>
        It can be hard and time consuming to navigate through a match video.
        korfball.io has a number of different features to allow you to access
        the parts of the match that you want to see instantly.
      </Paragraph>
      <Image
        src={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/pages/about/advanced-navigation.jpg`}
        alt="advanced navigation"
        title="advanced navigation"
      />
      <Paragraph>
        Skip through the action to see the bits of the match that you are
        interested in.
      </Paragraph>
      <Image
        src={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/pages/about/events-navigation.jpg`}
        alt="events navigation"
        title="events navigation"
      />
      <Paragraph>
        When the match is stopped for more than 5 seconds, you will be offered a
        button to skip to the next play restart. This means that you can skip
        all injury and other delays effortlessly.
      </Paragraph>
      <Image
        src={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/pages/about/restart-navigation.jpg`}
        alt="restart navigation"
        title="restart navigation"
      />
      <SectionHeader>Contact us</SectionHeader>
      <Paragraph>
        If you are a fan of korfball or statistics, we would love to hear from
        you. Get in touch with us <StyledLink to="/contact">here</StyledLink>.
      </Paragraph>
    </Container>
  );
};

export default About;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  height: 100%;
  padding: 60px 5px 5px 5px;
  min-height: calc(100vh - 50px);
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  background-color: ${(props) => props.theme.colours.mainPageBackground};
  align-items: left;
  line-height: 1.2;
`;

const SectionHeader = styled.span`
  margin: 10px 0;
  display: flex;
  font-size: 26px;
  text-transform: uppercase;
  font-weight: bold;
  align-self: center;
`;

const Paragraph = styled.p`
  padding: 5px;
  line-height: 1.4;
  font-size: 18px;
`;

const SubHeader = styled.span`
  margin: 10px 0;
  display: flex;
  padding: 5px;
  font-size: 22px;
  text-transform: uppercase;
`;

const Image = styled.img`
  border-radius: 5px;
  margin: 5px auto;
  max-width: 100%;
`;

const StyledLink = styled(Link)`
  display: inline;
  color: ${(props) => props.theme.colours.mainColour};
  text-decoration: underline;
  cursor: pointer;
  &:hover,
  &:active {
    outline: none;
  }
`;

const SectionRow = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  @media (min-width: 900px) {
    margin-bottom: 5px;
    flex-direction: row;
  }
`;
