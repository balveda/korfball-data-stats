import React, { useState } from "react";
import styled from "styled-components";
import { DragDropContext } from "@hello-pangea/dnd";
import { nanoid } from "nanoid";

import { useUiState } from "../../context/UiContext";

import ManualCommentaryDivision from "./ManualCommentaryDivision";

import {
  getManualLeftAndRightDivisionObjects,
  getManualDivisionData,
} from "../../utils/manualCommentaryHelperFunctions";

import { SAVE_SUB_ACTION } from "../../hooks/commentary/commentaryDataTypes";

const ManualCommentaryTeamPlayers = ({
  match,
  players,
  teams,
  pendingSub,
  handleSetPendingSub,
  showInputControls,
  attackTeamId,
  actions,
  handleSetActivePlayer,
  showFullScreen,
  activePlayerId,
  handleDeletePlayer,
  handleAddPlayer,
  commentaryData,
  handleSavePlayer,
  sortByGender,
  selectedSlot,
  processTeamGoalUpDown,
  dispatchCommentaryData,
  shouldConvertNamesToTitleCase,
  handleSwitchTeamAttackDefence,
  handleShowPlayer,
}) => {
  const uiState = useUiState();
  const scoreActions = commentaryData.manualMatches.reduce((acc, val) => {
    return !acc.length && val.matchId === match.matchId ? val.actions : acc;
  }, []);

  const [dragNotification, setDragNotification] = useState();

  const onDragUpdate = (result) => {
    if (!result.destination) return;
    const { destination, source, draggableId } = result;
    const notification = dropNotification({ destination, source, draggableId });
    if (notification) {
      setDragNotification({
        droppableId: destination.droppableId,
        message: notification.message,
        valid: notification.valid,
      });
    } else {
      setDragNotification(null);
    }
  };

  const dropNotification = ({ destination, draggableId }) => {
    const destinationPlayers = players.filter(
      (p) => destination.droppableId === p.divisionLabel
    );
    const draggingPlayer = players.find((p) => p.playerId === draggableId);
    const validate = validateDivision(
      [...destinationPlayers, draggingPlayer],
      destination.droppableId
    );
    return {
      valid: validate.valid,
      message: `${validate.femalePlayers} female & ${validate.malePlayers} male`,
    };
  };

  const { leftSideDivisionObjects, rightSideDivisionObjects } =
    getManualLeftAndRightDivisionObjects({ teams, match, attackTeamId });

  const validateDivision = (divisionPlayers, divisionLabel) => {
    const malePlayers = divisionPlayers.reduce((acc, val) => {
      return val.playerGender === "male" ? acc + 1 : acc;
    }, 0);
    const femalePlayers = divisionPlayers.reduce((acc, val) => {
      return val.playerGender === "female" ? acc + 1 : acc;
    }, 0);
    const complete =
      ["S"].includes(divisionLabel.substring(4, 5)) ||
      (malePlayers === 2 && femalePlayers === 2);
    const valid =
      ["S"].includes(divisionLabel.substring(4, 5)) ||
      (malePlayers < 3 && femalePlayers < 3);

    return { valid, malePlayers, femalePlayers, divisionLabel, complete };
  };

  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;
    if (!destination || destination.droppableId === source.droppableId) {
      return;
    } else {
      const destinationPlayers = players.filter(
        (p) => destination.droppableId === p.divisionLabel
      );
      const draggingPlayer = players.find((p) => p.playerId === draggableId);
      const validate = validateDivision(
        [...destinationPlayers, draggingPlayer],
        destination.droppableId
      );
      if (validate.valid) {
        handleSavePlayer({
          ...draggingPlayer,
          divisionLabel: destination.droppableId,
        });
        dispatchCommentaryData({
          type: SAVE_SUB_ACTION,
          payload: {
            subAction: {
              playerInId: draggingPlayer.playerId,
              actionId: nanoid(),
              actionType: "subAction",
              matchId: match.matchId,
              targetDivision: destination.droppableId,
            },
          },
        });
      }
    }
    setDragNotification(null);
  };

  const showTeamsInRow = !showFullScreen || uiState.windowHeight < 250;
  const responsiveShowInputControls =
    showInputControls && uiState.windowWidth > 700;

  const reverseTeams = !leftSideDivisionObjects[0].isAttackTeam;

  const divisionObjects = [
    ...leftSideDivisionObjects,
    ...rightSideDivisionObjects,
  ]
    .map((divisionObject, index) => {
      const divisionData = getManualDivisionData({
        ...divisionObject,
        isLeftSideTeam: [0, 1, 2].includes(index),
        divisionIndex: index < 3 ? index : index - 3,
        isMiddleDivision: [1, 4].includes(index),
        match,
        attackTeamId,
        scoreActions,
        players,
      });
      Object.assign(divisionObject, divisionData);
      return divisionObject;
    })
    .filter((_, index) => {
      return !showFullScreen || [0, 3].includes(index);
    });

  return (
    <Container showInputControls={showInputControls}>
      <TeamsSection showTeamsInRow={showTeamsInRow} reverseTeams={reverseTeams}>
        {["leftTeam", "rightTeam"].map((sideTeam) => {
          return (
            <TeamSection key={`${sideTeam}`}>
              <DragDropContext
                onDragEnd={onDragEnd}
                onDragUpdate={onDragUpdate}
              >
                {divisionObjects
                  .filter((_, index) =>
                    sideTeam === "leftTeam" ? index < 3 : index > 2
                  )
                  .map((divisionObject, index) => {
                    return (
                      <ManualCommentaryDivision
                        key={divisionObject.divisionLabel}
                        dragNotification={
                          dragNotification &&
                          dragNotification.droppableId ===
                            divisionObject.divisionLabel
                            ? dragNotification
                            : null
                        }
                        divisionObject={divisionObject}
                        divisionObjects={divisionObjects}
                        teams={teams}
                        pendingSub={pendingSub}
                        handleSetPendingSub={handleSetPendingSub}
                        showInputControls={responsiveShowInputControls}
                        handleSetActivePlayer={handleSetActivePlayer}
                        topDivision={index === 0}
                        showFullScreen={showFullScreen}
                        match={match}
                        activePlayerId={activePlayerId}
                        handleDeletePlayer={handleDeletePlayer}
                        handleAddPlayer={handleAddPlayer}
                        attackTeamId={attackTeamId}
                        actions={actions}
                        sortByGender={sortByGender}
                        selectedSlot={selectedSlot}
                        commentaryData={commentaryData}
                        processTeamGoalUpDown={processTeamGoalUpDown}
                        shouldConvertNamesToTitleCase={
                          shouldConvertNamesToTitleCase
                        }
                        handleSwitchTeamAttackDefence={
                          handleSwitchTeamAttackDefence
                        }
                        handleShowPlayer={handleShowPlayer}
                        showTeamColours={commentaryData.showTeamColours}
                        dispatchCommentaryData={dispatchCommentaryData}
                        handleSavePlayer={handleSavePlayer}
                      />
                    );
                  })}
              </DragDropContext>
            </TeamSection>
          );
        })}
      </TeamsSection>
    </Container>
  );
};

export default ManualCommentaryTeamPlayers;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  margin: 0 auto;
`;

const TeamsSection = styled.div`
  display: flex;
  width: 100%;
  ${"" /* height: 100%; */}
  flex:${(props) => (props.showTeamsInRow ? 1 : null)};
  flex-direction: ${(props) =>
    props.showTeamsInRow
      ? "row"
      : !props.reverseTeams
      ? "column"
      : "column-reverse"};
  ${"" /* border: 10px solid blue; */}
`;

const TeamSection = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
`;
