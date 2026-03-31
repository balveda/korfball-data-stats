import React from "react";
import styled from "styled-components";

import { KeyboardArrowLeft as BackIcon } from "@styled-icons/material/KeyboardArrowLeft";
import { KeyboardArrowRight as NextIcon } from "@styled-icons/material/KeyboardArrowRight";
import { ExpandMore as ShowMoreIcon } from "@styled-icons/material/ExpandMore";
import { ExpandLess as ShowLessIcon } from "@styled-icons/material/ExpandLess";

import IconWrapper from "./common/IconWrapper";

const PlaylistNavigation = ({
  match,
  playlistObject,
  currentAction,
  allActions,
  goToAction,
  goToMatch,
  matches,
  loopPlaylist,
  showMatchesList,
  showActionsList,
  handleShowList,
}) => {
  if (!match || !currentAction) return null;
  const actions = allActions.filter((a) => a.matchId === match.matchId);

  const progressText = currentAction
    ? playlistObject.type === "attacks"
      ? `${
          actions
            .filter((a) => a.matchId === match.matchId)
            .findIndex((a) => a.actionId === currentAction.actionId) /
            2 +
          1
        }/${Math.floor(
          actions.filter((a) => a.matchId === match.matchId).length / 2
        )}`
      : `${playlistObject.type === "goals" ? "goal" : "shot"} ${
          actions
            .filter(
              (a) =>
                a.matchId === match.matchId &&
                ((playlistObject.type === "shots" && a.shot) ||
                  (playlistObject.type === "goals" && a.goal))
            )
            .findIndex((a) => a.actionId === currentAction.actionId) + 1
        }/${actions.reduce((acc, val) => {
          return val.matchId === match.matchId &&
            ((playlistObject.type === "shots" && val.shot) ||
              (playlistObject.type === "goals" && val.goal))
            ? acc + 1
            : acc;
        }, 0)}
    `
    : "";

  const validPreviousMatch =
    loopPlaylist ||
    (currentAction &&
      matches.findIndex((m) => m.matchId === currentAction.matchId) > 0);

  const validNextMatch =
    loopPlaylist ||
    (currentAction &&
      matches.findIndex((m) => m.matchId === currentAction.matchId)) <
      matches.length - 1;

  const validPreviousAction =
    currentAction &&
    actions.find(
      (a) =>
        a.matchId === currentAction.matchId &&
        a.actionIndex < currentAction.actionIndex
    );

  const validNextAction =
    loopPlaylist ||
    validNextMatch ||
    (currentAction &&
      actions.find(
        (a) =>
          a.matchId === currentAction.matchId &&
          a.actionIndex > currentAction.actionIndex
      ));

  return (
    <Container>
      <TwoSidedButton>
        <NavigateIconWrapper
          size={30}
          onClick={() => {
            if (validPreviousAction) {
              goToAction({ direction: "previous" });
            }
          }}
          active={validPreviousAction}
        >
          <BackIcon />
        </NavigateIconWrapper>
        <ProgressWrapper
          active={showActionsList}
          onClick={(event) => handleShowList({ type: "actions", event })}
        >
          <ProgressText>{progressText}</ProgressText>
          <IconWrapper size={18}>
            {showActionsList ? <ShowLessIcon /> : <ShowMoreIcon />}
          </IconWrapper>
        </ProgressWrapper>
        <NavigateIconWrapper
          size={30}
          onClick={() => {
            if (validNextAction) {
              goToAction({ direction: "next", skipCurrent: true });
            }
          }}
          active={validNextAction}
        >
          <NextIcon />
        </NavigateIconWrapper>
      </TwoSidedButton>

      {matches.length > 1 && (
        <TwoSidedButton>
          <NavigateIconWrapper
            size={30}
            onClick={() => {
              if (validPreviousMatch) {
                goToMatch({ direction: "previous" });
              }
            }}
            active={validPreviousMatch}
          >
            <BackIcon />
          </NavigateIconWrapper>
          <ProgressWrapper
            active={showMatchesList}
            onClick={(event) => handleShowList({ type: "matches", event })}
          >
            <ProgressText>
              {`Match ${
                matches.findIndex((a) => a.matchId === currentAction.matchId) +
                1
              }/${matches.length}`}
            </ProgressText>{" "}
            <IconWrapper size={18}>
              {showMatchesList ? <ShowLessIcon /> : <ShowMoreIcon />}
            </IconWrapper>
          </ProgressWrapper>

          <NavigateIconWrapper
            size={30}
            onClick={() => {
              if (validNextMatch) {
                goToMatch({ direction: "next" });
              }
            }}
            active={validNextMatch}
          >
            <NextIcon />
          </NavigateIconWrapper>
        </TwoSidedButton>
      )}
    </Container>
  );
};

export default PlaylistNavigation;

const Container = styled.div`
  display: flex;
  align-items: center;
  height: 41px;
`;

const TwoSidedButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 3px;
  ${
    "" /* color: ${(props) => props.textColour || props.theme.colours.whiteOpacity60}; */
  }
  background-color: ${(props) => props.theme.colours.blackOpacity60};
`;

const NavigateIconWrapper = styled(IconWrapper)`
  opacity: ${(props) => (props.active ? 0.9 : 0.4)};
`;

const ProgressText = styled.div`
  display: flex;
  align-items: center;
  white-space: nowrap;
  font-size: 12px;
  margin: 0 4px;
  text-transform: capitalize;
`;

const ProgressWrapper = styled.div`
  display: flex;
  cursor: pointer;
  opacity: ${(props) => (props.active ? 1 : 0.8)};
  &:hover {
    opacity: 1;
  }
`;

// const MetaButton = styled.button`
//   display: flex;
//   flex-direction: row;
//   align-items: center;
//   border-radius: 3px;
//   border: 1px solid transparent;
//   opacity: ${(props) => (props.active ? 0.8 : 0.5)};
//   &:hover {
//     border: 1px solid
//       ${(props) =>
//         props.active ? props.theme.colours.whiteOpacity20 : "transparent"};
//     opacity: ${(props) => (props.active ? 1 : 0.5)};
//   }
//   &:active {
//     transform: translateY(2px);
//   }
//   color: ${(props) => props.textColour || props.theme.colours.whiteOpacity60};
//   background-color: ${(props) =>
//     props.colour || props.theme.colours.blackOpacity60};
//   cursor: ${(props) => (props.active ? "pointer" : "default")};
// `;

// const ButtonText = styled.div`
//   display: none;
//   flex-direction: row;
//   margin-right: 5px;
//   margin-left: 5px;
//   white-space: nowrap;
//   @media (${(props) => props.theme.device.tablet}) {
//     display: flex;
//   }
// `;
