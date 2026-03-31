import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";

import { MicNone as MicIcon } from "@styled-icons/material/MicNone";
import { Assessment as StatsIcon } from "@styled-icons/material/Assessment";

import IconWrapper from "./common/IconWrapper";
import SpriteIcon from "./common/SpriteIcon";

const MatchLinks = ({ match }) => {
  return (
    <Container>
      {match.leagueId === "wk" && (
        <MetaButtonLink to={`/commentary-match/${match.matchId}`}>
          <IconWrapper active={true} size={30} colour="white">
            <MicIcon />
          </IconWrapper>
          <ButtonText>commentary</ButtonText>
        </MetaButtonLink>
      )}
      {match.leagueId === "wk" && (
        <MetaButtonExternalLink href={`${match.dataURL}`} target="_blank">
          <SpriteIcon iconName="IKFLogo" height={24} />
          <ButtonText>IKF</ButtonText>
        </MetaButtonExternalLink>
      )}
      {match.leagueId === "kl" && (
        <MetaButtonLink to={`/kl-match-statistics/${match.matchId}`}>
          <IconWrapper active={true} size={30} colour="white">
            <StatsIcon />
          </IconWrapper>
          <ButtonText>statistics</ButtonText>
        </MetaButtonLink>
      )}
    </Container>
  );
};

export default MatchLinks;

const Container = styled.div`
  display: flex;
`;

const MetaButtonLink = styled(Link)`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
  text-decoration: none;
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
`;

const MetaButtonExternalLink = styled.a`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
  text-decoration: none;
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
  padding-left: 3px;
  padding-right: 3px;
`;

const ButtonText = styled.div`
  display: none;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  @media (${(props) => props.theme.device.tablet}) {
    display: flex;
  }
`;
