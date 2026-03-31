import React from "react";
import styled from "styled-components";

import CustomIcon from "components/common/CustomIcon";

const iconTypes = [
  "filterIcon",
  "upIcon",
  "downIcon",
  "sortIcon",
  "cancelIcon",
  "micIcon",
  "badIcon",
  "goodIcon",
  "refreshIcon",
  "importIcon",
  "launchIcon",
  "poolsIcon",
  "historyIcon",
  "helpIcon",
  "createIcon",
  "microphoneIcon",
  "actionsIcon",
  "chartsIcon",
  "summaryIcon",
  "playersIcon",
  "divisionsIcon",
  "settingsIcon",
  "matchControl",
  "communication",
  "teamWork",
  "decisionMaking",
  "hourGlass",
  "shot",
  "missedShot",
  "whistle",
  "steal",
  "giveCard",
  "card",
  "substitution",
  "ballOver",
  "clockRunning",
  "clockStopped",
  "ball",
  "timeOut",
  "changeOfEnds",
  "male",
  "female",
  "statsIcon",
  "playlistIcon",
  "enhanceIcon",
  "tagIcon",
  "fullscreen",
  "closeFullscreen",
  "createVideo",
];

const CustomIcons = () => {
  return (
    <Container>
      {iconTypes.map((iconType) => {
        return (
          <Wrapper key={iconType}>
            <CustomIcon iconType={iconType} size={42} fill="white" />
            <IconType>{iconType}</IconType>
          </Wrapper>
        );
      })}
    </Container>
  );
};

export default CustomIcons;

const Container = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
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

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px;
  justify-content: center;
`;

const IconType = styled.div`
  padding: 5px;
`;
