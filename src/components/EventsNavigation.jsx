import React, { useState, useEffect } from "react";
import styled from "styled-components";

import { KeyboardArrowLeft as PreviousIcon } from "@styled-icons/material/KeyboardArrowLeft";
import { KeyboardArrowRight as NextIcon } from "@styled-icons/material/KeyboardArrowRight";

import { getNavigationSeekToTime } from "../utils/videoStateFunctions";

import { createPeriodLabel } from "../utils/createPeriodLabel";

import IconWrapper from "./common/IconWrapper";

const EventsNavigation = ({
  match,
  allActions,
  videoState,
  playlistState,
  handleSeekTo,
  column = false,
}) => {
  const [goToList, setGoToList] = useState([]);
  const { playedSeconds } = videoState;

  useEffect(() => {
    const startPeriodsGoToList = [];
    allActions.forEach((a) => {
      if (a.startOfPeriod) {
        startPeriodsGoToList.push({
          label: createPeriodLabel(a.matchPeriod, match.matchPeriods),
          seekToValue: a.createdAt,
        });
      } else {
        if (a.matchComplete) {
          startPeriodsGoToList.push({
            label: "End",
            seekToValue: a.createdAt,
          });
        }
      }
    });
    const newGoToList = [...startPeriodsGoToList].map((item) => {
      if (item.command) {
        item.seekToValue = getNavigationSeekToTime({
          commandType: item.command,
          allActions,
          videoState,
        });
      }
      return item;
    });
    if (newGoToList.length !== goToList.length) {
      setGoToList(newGoToList);
    }
  }, [
    allActions,
    goToList.length,
    match.matchPeriods,
    playedSeconds,
    videoState,
  ]);

  return (
    <Container column={column}>
      {!playlistState.playlistPlaying &&
        goToList
          .filter((i) => i.seekToValue)
          .map((item) => {
            return (
              <MetaButton
                key={item.label}
                iconPosition={
                  item.seekToValue > videoState.playedSeconds ? "right" : "left"
                }
                onClick={() => {
                  handleSeekTo({
                    seekToTime: item.seekToValue,
                    seekNotification: {
                      seekFromTime: videoState.playedSeconds,
                      seekToTime: item.seekToValue,
                      seekRealTime: Date.now(),
                      seekType: "events",
                      seekLabel: "",
                    },
                  });
                }}
              >
                <IconWrapper size={18}>
                  {item.seekToValue > videoState.playedSeconds ? (
                    <NextIcon />
                  ) : (
                    <PreviousIcon />
                  )}
                </IconWrapper>
                <ButtonText>{item.label}</ButtonText>
              </MetaButton>
            );
          })}
    </Container>
  );
};

export default EventsNavigation;

const Container = styled.div`
  display: flex;
  flex-direction: ${(props) => (props.column ? "column" : "row")};
  align-items: center;
  height: auto;
  flex-wrap: wrap;
  justify-content: center;
  @media (min-width: 1000px) {
    height: ${(props) => (props.column ? "auto" : "40px")};
  }
  font-size: 14px;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: ${(props) =>
    props.iconPosition === "right" ? "row-reverse" : "row"};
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
  background-color: ${(props) => props.theme.colours.blackOpacity40};
  cursor: pointer;
  border-radius: 4px;
  margin: 5px 2px;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
  text-decoration: none;
  white-space: nowrap;
`;
