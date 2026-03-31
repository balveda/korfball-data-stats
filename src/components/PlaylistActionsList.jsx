import React, { useRef } from "react";
import styled from "styled-components";
import ActionDetailsRow from "./common/ActionDetailsRow";
import CustomScrollContainer from "./common/CustomScrollContainer";

import useOnClickOutside from "../hooks/onClickOutside";

const PlaylistActionsList = ({
  allActions,
  currentAction,
  teams,
  players,
  goToAction,
  matches,
  setShowActionsList,
}) => {
  const containerRef = useRef();
  const match = matches.find((m) => m.matchId === currentAction.matchId);
  const actions = allActions.filter((a) => a.matchId === currentAction.matchId);
  const containerHeight = actions.length > 5 ? 200 : actions.length * 32;
  useOnClickOutside(containerRef, () => setShowActionsList(false));

  const currentActionInListIndex = actions.findIndex(
    (a) => a.actionId === currentAction.actionId
  );

  const scrollTo =
    actions.length > 4 ? currentActionInListIndex * 35 - 25 : null;

  return (
    <Container ref={containerRef}>
      <CustomScrollContainer forceHeight={containerHeight} scrollTo={scrollTo}>
        {actions.map((action, index) => {
          return (
            <ActionWrapper
              key={action.actionId}
              onClick={() => goToAction({ action })}
              isCurrentAction={action.actionId === currentAction.actionId}
            >
              <ActionDetailsRow
                accent={index % 2 === 0}
                teams={teams}
                players={players}
                action={action}
                match={match}
                hideMatchTime={true}
              />
            </ActionWrapper>
          );
        })}
      </CustomScrollContainer>
    </Container>
  );
};

export default PlaylistActionsList;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 50000;
  width: 100%;
`;

const ActionWrapper = styled.div`
  display: flex;
  cursor: pointer;
  width: 100%;
  border: 1px solid
    ${(props) =>
      props.isCurrentAction
        ? props.theme.colours.whiteOpacity40
        : "transparent"};
  &:hover {
    /* transform: translate3D(0, -1px, 0) scale(1.02); */
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
    background-color: ${(props) => props.theme.colours.rowBackgroundAccent};
  }
`;
