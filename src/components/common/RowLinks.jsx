import React from "react";
import styled from "styled-components";
import SpriteIcon from "../common/SpriteIcon";
import { ReactComponent as YouTube } from "../../assets/icons/youtube-logo.svg";

import PanelRow from "./PanelRow";

const RowLinks = ({ match, rowType, links = [] }) => {
  const initialLinks = [
    {
      label: "Match on World Korfball",
      url: match.dataURL,
      iconName: `IKFLogo`,
    },
    {
      label: "Match on Youtube",
      url: match.videoURL,
      iconName: `youtubeLogo`,
    },
  ];
  return (
    <Container>
      {[...links.concat(initialLinks)]
        .filter((l) => l)
        .map((link) => {
          return (
            <Row key={link.label} borderBottom={rowType === "borderBottom"}>
              <ExternalLink href={link.url} target="_blank">
                {link.iconName === "youtubeLogo" ? (
                  <YouTubeIcon height={20} width={26} />
                ) : (
                  <SpriteIcon iconName={link.iconName} height={12} />
                )}
                <LinkText>{link.label}</LinkText>
              </ExternalLink>
            </Row>
          );
        })}
    </Container>
  );
};

export default RowLinks;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const Row = styled(PanelRow)`
  border-bottom: ${(props) =>
    props.borderBottom
      ? `1px solid ${props.theme.colours.whiteOpacity20}`
      : ""};
`;

const ExternalLink = styled.a`
  display: flex;
  align-items: center;
  margin-right: 5px;
  text-decoration: none;
  outline: none;
  color: white;
`;

const LinkText = styled.div`
  display: flex;
  align-items: center;
  cursor: pointer;
  margin-left: 10px;
`;

const YouTubeIcon = styled(YouTube)`
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
`;
