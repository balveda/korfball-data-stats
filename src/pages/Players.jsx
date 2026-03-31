import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";

import { Audio } from "react-loader-spinner";

import { More as MoreStatsIcon } from "@styled-icons/material/More";

import useFetch from "../hooks/useFetch";

import ListSelector from "../components/common/ListSelector";
import PlayersTable from "../components/PlayersTable";

const initialNumberOfPlayers = 20;
const Players = () => {
  const navigate = useNavigate();
  const [uniquePlayers, setUniquePlayers] = useState([]);
  const [showFullStats, setShowFullStats] = useState(false);
  const [teams, setTeams] = useState([]);
  const { response, isLoading } = useFetch("/api/players/allUniquePlayers");

  useEffect(() => {
    if (response && !uniquePlayers.length) {
      const uniquePlayers = response.allPlayers;
      setTeams(response.teams);
      setUniquePlayers(uniquePlayers);
    }
  }, [response, uniquePlayers]);

  const handlePlayerChange = (player) => {
    if (player) {
      navigate(`/player/${player.playerUrl}`);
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
      {uniquePlayers.length > 0 && (
        <SelectRow>
          <ListSelector
            items={uniquePlayers}
            itemKey="uniquePlayerId"
            valueKey="playerName"
            width={350}
            placeholder="Search for player"
            onChange={handlePlayerChange}
            teams={teams}
          />
          <OptionWrapper
            size={30}
            rotateIcon={showFullStats}
            onClick={() => setShowFullStats(!showFullStats)}
          >
            <MoreStatsIcon />
          </OptionWrapper>
        </SelectRow>
      )}
      {uniquePlayers.length > 0 && (
        <PlayersTable
          players={uniquePlayers}
          initialNumberOfPlayers={initialNumberOfPlayers}
          showFullStats={showFullStats}
          hidePlaylistLinks={showFullStats}
          filterWkTeamIds={null}
          teams={teams}
        />
      )}
    </Container>
  );
};

export default Players;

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
`;

const SelectRow = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  font-size: 22px;
  align-items: center;
  padding: 5px;
  justify-content: center;
  margin: 10px auto 5px auto;
  @media (min-width: 820px) {
    flex-direction: row;
    width: 100%;
  }
  position: relative;
  max-width: ${(props) => (props.theme.layout.maxAppWidth * 2) / 3}px;
`;

const CentreWrapper = styled.div`
  height: 100px;
  width: 100px;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50px, -50px);
`;

const OptionWrapper = styled.svg`
  position: absolute;
  top: 5px;
  right: 5px;
  display: none;
  color: ${(props) => props.textColour};
  fill: ${(props) => props.colour};
  cursor: pointer;
  height: ${(props) => (props.size ? `${props.size}px` : "14px")};
  width: ${(props) => (props.size ? `${props.size}px` : "14px")};
  margin: 2px;
  margin-left: ${(props) => (props.right ? "auto" : "")};
  padding: 2px;
  border-radius: 4px;
  border: 1px solid transparent;
  &:hover {
    color: ${(props) => props.theme.colours.menuIconHoverColour};
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  }
  transform: ${(props) => (props.rotateIcon ? "rotate(180deg)" : null)};
  opacity: 0.8;
  @media (${(props) => props.theme.device.laptop}) {
    display: flex;
  }
`;
