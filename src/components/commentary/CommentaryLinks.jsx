import React from "react";
import styled from "styled-components";
import { ReactComponent as YouTube } from "../../assets/icons/youtube-logo.svg";
import SpriteIcon from "../common/SpriteIcon";
import CustomIcon from "components/common/CustomIcon";

const parseVideoID = (string) => {
  if (!string || string === "") {
    return "";
  }

  const index = string.indexOf("v=");
  if (index === -1) {
    return "";
  }

  return string.substring(index + 2);
};

const CommentaryLinks = ({ match, taggedMatchId }) => {
  const matchVideoURL = match?.videoURL;
  const videoId = parseVideoID(matchVideoURL);
  const commentaryLinks = [
    {
      label: "World Korfball",
      url: match.dataURL,
      iconName: `IKFLogo`,
    },
    {
      label: "YouTube",
      url: match.videoURL,
      iconName: `youtubeLogo`,
    },
    {
      label: "YouTube chat",
      url: videoId
        ? `https://www.youtube.com/live_chat?is_popout=1&v=${videoId}`
        : null,
      iconName: `youtubeLogo`,
    },
  ];

  return (
    <Container>
      {taggedMatchId && (
        <>
          <Row>
            <>
              <CustomIcon iconType="ball" size={22} />
              <ExternalLink
                href={`/match-statistics/${taggedMatchId}`}
                target="_blank"
              >
                <LinkText>Match with enhanced statistics</LinkText>
              </ExternalLink>
            </>
          </Row>
          <Divider />
        </>
      )}
      <SpacedRow>
        {commentaryLinks
          .filter((l) => l.url)
          .map((link) => {
            return (
              <ExternalLink key={link.label} href={link.url} target="_blank">
                {link.iconName === "youtubeLogo" ? (
                  <YouTubeIcon height={20} width={26} />
                ) : (
                  <SpriteIcon iconName={link.iconName} height={16} />
                )}
                <LinkText>{link.label}</LinkText>
              </ExternalLink>
            );
          })}
      </SpacedRow>
    </Container>
  );
};

export default CommentaryLinks;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  padding: 5px 0;
`;

const Row = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 5px;
`;

const SpacedRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 5px 10px;
  justify-content: space-between;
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
  margin-left: 5px;
`;

const YouTubeIcon = styled(YouTube)`
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
`;

const Divider = styled.div`
  border-top: 1px solid ${(props) => props.theme.colours.whiteOpacity35};
  margin: 0px 10px;
`;
