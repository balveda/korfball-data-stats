import React, { useRef } from "react";
import styled from "styled-components";
import { Link, useNavigate } from "react-router-dom";

import { OndemandVideo as PlaylistIcon } from "@styled-icons/material/OndemandVideo";

import useResizeObserver from "../hooks/useResizeObserver";

import IconWrapper from "./common/IconWrapper";
import SpriteIcon from "./common/SpriteIcon";

const FeaturedPlayersWithImage = ({ players, teams }) => {
  const navigate = useNavigate();
  const containerRef = useRef();
  const dimensionsRef = useRef();
  dimensionsRef.current = useResizeObserver(containerRef);

  const dimensions = dimensionsRef.current;
  const containerWidth = dimensions ? dimensions.width : 0;

  let numberOfPlayersPerRow =
    containerWidth > 900 ? 5 : containerWidth < 800 ? 2 : 3;
  let numberOfRows =
    numberOfPlayersPerRow === 2 ? 2 : numberOfPlayersPerRow === 3 ? 2 : 1;
  let playerWidth = containerWidth / numberOfPlayersPerRow;

  const numberOfPlayers = numberOfRows * numberOfPlayersPerRow;

  const handlePlaylistClick = ({ playlist, player, event }) => {
    event.preventDefault();
    navigate(
      `/playlist?playerName=${player.playerUrl}&playlist=${playlist}&domain=player`
    );
  };
  return (
    <Container ref={containerRef}>
      <PlayersTable>
        {!players && <PlayersTable height={(playerWidth * 550) / 400} />}
        {players &&
          [...players].slice(0, numberOfPlayers).map((player, index) => {
            return (
              <Link
                key={player.uniquePlayerId}
                to={`/player/${player.playerUrl}`}
                style={{ textDecoration: "none" }}
              >
                <PlayerSection
                  backgroundImage={`${process.env.REACT_APP_AMAZON_IMAGES_URI}images/players/${player.playerUrl}400-550.jpg`}
                  width={playerWidth}
                  height={(playerWidth * 550) / 400}
                >
                  <PlayerLogos>
                    {player.wkCloneTeamIds.map((wkTeamId) => {
                      const team = teams.find((t) => t.wkTeamId === wkTeamId);
                      return (
                        <LogoWrapper
                          width={20}
                          key={`${player.playerId}-${wkTeamId}`}
                          noLeftMargin={index > 0}
                        >
                          <SpriteIcon item={team} height={20} />
                        </LogoWrapper>
                      );
                    })}
                  </PlayerLogos>
                  <PlayerName>{player.playerName}</PlayerName>
                  <PlaylistSection>
                    {player.totalShots > 0 && (
                      <MetaButton
                        active
                        onClick={(event) =>
                          handlePlaylistClick({
                            playlist: "shots",
                            event,
                            player,
                          })
                        }
                      >
                        <ButtonText>Shots</ButtonText>
                        <IconWrapper size={30}>
                          <PlaylistIcon />
                        </IconWrapper>
                      </MetaButton>
                    )}
                    {player.totalGoals > 0 && (
                      <MetaButton
                        active
                        onClick={(event) =>
                          handlePlaylistClick({
                            playlist: "goals",
                            event,
                            player,
                          })
                        }
                      >
                        <ButtonText>Goals</ButtonText>
                        <IconWrapper size={30}>
                          <PlaylistIcon />
                        </IconWrapper>
                      </MetaButton>
                    )}
                  </PlaylistSection>
                </PlayerSection>
              </Link>
            );
          })}
      </PlayersTable>
    </Container>
  );
};

export default FeaturedPlayersWithImage;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100px;
`;

const PlayersTable = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  flex-wrap: wrap;
  justify-content: space-around;
  height: ${(props) => (props.height ? `${props.height}px` : "auto")};
`;

const PlayerSection = styled.div`
  display: flex;
  flex-direction: column;
  padding: 5px;
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
  align-items: center;
  background-image: linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)),
    url(${(props) => props.backgroundImage});
  background-repeat: no-repeat;
  background-size: contain;
  background-position: top;
  &:hover {
    background-image: linear-gradient(rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.2)),
      url(${(props) => props.backgroundImage});
    /* transform: translate3D(0, -1px, 0) scale(1.4); */
    z-index: 100;
  }
`;

const PlaylistSection = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
`;

const PlayerLogos = styled.div`
  display: flex;
  margin-top: auto;
`;

const PlayerName = styled.div`
  display: flex;
  align-items: center;
  margin: 0 auto;
  text-decoration: none;
  outline: none;
  font-size: 24px;
  text-align: center;
  color: ${(props) => props.theme.colours.mainColour};
`;

const LogoWrapper = styled.div`
  display: flex;
  margin: 5px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
    background-color: ${(props) => props.theme.colours.blackOpacity40};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.blackOpacity20};
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
  outline: none;
  text-decoration: none;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
  text-decoration: none;
  outline: none;
`;
