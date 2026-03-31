import React from "react";
import styled from "styled-components";

// import { CancelPresentation as CancelIcon } from "@styled-icons/material/CancelPresentation";
// import { KeyboardArrowLeft as BackIcon } from "@styled-icons/material/KeyboardArrowLeft";
// import { KeyboardArrowRight as NextIcon } from "@styled-icons/material/KeyboardArrowRight";
// import IconWrapper from "./common/IconWrapper";

import VideoShortActionSettings from "./VideoShortActionSettings";

const VideoShortController = ({ action, dispatchVideoShortActions }) => {
  return (
    <Container>
      <VideoShortActionSettings
        action={action}
        dispatchVideoShortActions={dispatchVideoShortActions}
      />
    </Container>
  );
};

export default VideoShortController;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-size: 14px;
  flex-wrap: wrap;
  border-top: 1px solid ${(props) => props.theme.colours.whiteOpacity5};
  align-items: center;
  justify-content: flex-start;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
  }
  //
`;

// const Row = styled.div`
//   display: flex;
//   align-items: center;
//   width: 100%;
//   min-height: 100px;
// `;

// const MetaButton = styled.div`
//   display: flex;
//   flex-direction: row;
//   align-items: center;
//   border-radius: 2px;
//   border: 1px solid transparent;
//   &:hover {
//     border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
//   }
//   &:active {
//     opacity: 1;
//     transform: translateY(2px);
//   }
//   color: ${(props) => props.theme.colours.mainColour};
//   background-color: ${(props) => props.theme.colours.buttonBackground};
//   cursor: pointer;
//   border-radius: 4px;
//   margin: 5px;
//   outline: none;
//   text-decoration: none;
// `;

// const ButtonText = styled.div`
//   display: flex;
//   flex-direction: row;
//   margin-right: 5px;
//   margin-left: 5px;
//   margin-top: 2px;
//   text-decoration: none;
//   outline: none;
//   white-space: nowrap;
// `;
