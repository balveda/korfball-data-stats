import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useUiState } from "../context/UiContext";

import { ChangeCircle as SwitchIcon } from "@styled-icons/material/ChangeCircle";

import DivisionPlayers from "./DivisionPlayers";

import { DivisionToken } from "./common/Tokens";
import IconWrapper from "./common/IconWrapper";

const MatchStatsDivisionsPanel = ({
  players,
  teams,
  actions,
  match,
  divisions,
  allActions,
  showAllDivisions,
  showHeader = true,
  linkPlayers,
}) => {
  const uiState = useUiState();
  const showAll = showAllDivisions || uiState.windowWidth < 1000;
  const [showDivisionsReversed, setShowDivisionsReversed] = useState(false);

  useEffect(() => {
    setShowDivisionsReversed(false);
  }, [actions, teams]);

  const homeTeamDivision = divisions.find(
    (d) =>
      d.teamId === match.homeTeamId &&
      (showDivisionsReversed
        ? !["attack", "defence"].includes(d.label)
        : ["attack", "defence"].includes(d.label))
  );
  const awayTeamDivision = divisions.find(
    (d) =>
      d.teamId === match.awayTeamId &&
      (showDivisionsReversed
        ? !["attack", "defence"].includes(d.label)
        : ["attack", "defence"].includes(d.label))
  );

  if (!homeTeamDivision && !awayTeamDivision) return null;

  const displayDivisions = showAll
    ? divisions
    : [homeTeamDivision, awayTeamDivision];

  return (
    <Container>
      {showHeader && (
        <Row>
          <HeaderText>Divisions</HeaderText>
          {!showAll && (
            <MetaButton
              onClick={() => setShowDivisionsReversed(!showDivisionsReversed)}
            >
              <IconWrapper size={28}>
                <SwitchIcon />
              </IconWrapper>
              <ButtonText>Switch ends</ButtonText>
            </MetaButton>
          )}
        </Row>
      )}
      <MainBody>
        {displayDivisions.map((division) => {
          return (
            <DivisionWrapper key={division.divisionLabel}>
              <InnerDivision>
                <Row>
                  <DivisionToken
                    team={teams.find((t) => t.teamId === division.teamId)}
                    logoHeight={24}
                  />
                  <StatusText>{`in ${division.label}`}</StatusText>
                </Row>
                <DivisionPlayers
                  division={division}
                  teams={teams}
                  basePlayers={players}
                  actions={actions}
                  allActions={allActions}
                  linkPlayers={linkPlayers}
                />
              </InnerDivision>
            </DivisionWrapper>
          );
        })}
      </MainBody>
    </Container>
  );
};

export default MatchStatsDivisionsPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  font-size: 14px;
  width: 100%;
`;

const StatusText = styled.div`
  display: flex;
  margin-left: auto;
  margin-right: 5px;
  font-size: 14px;
  opacity: 0.8;
  text-transform: uppercase;
`;

const DivisionWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 5px;
  @media (${(props) => props.theme.device.tablet}) {
    width: 50%;
  }
`;

const InnerDivision = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity10};
`;

const Row = styled.div`
  display: flex;
  width: 100%;
  padding: 10px;
  min-height: 50px;
  align-items: center;
  border-bottom: ${(props) =>
    `1px solid ${props.theme.colours.whiteOpacity10}`};
  font-size: 18px;
`;

const HeaderText = styled.div`
  display: flex;
  margin-right: auto;
  font-size: 22px;
`;

const MainBody = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  flex-wrap: wrap;
  @media (${(props) => props.theme.device.tablet}) {
   flex-direction: row
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.buttonBackground};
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
