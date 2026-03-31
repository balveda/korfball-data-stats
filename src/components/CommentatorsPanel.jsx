import React, { useState, useEffect } from "react";
import styled from "styled-components";

import { AddCircle as AddIcon } from "@styled-icons/material/AddCircle";
import { Save as SaveIcon } from "@styled-icons/material/Save";
import { Delete as DeleteIcon } from "@styled-icons/material/Delete";
import IconWrapper from "./common/IconWrapper";
import PanelRow from "./common/PanelRow";

import useFetch from "hooks/useFetch";

import { useAsync } from "../hooks/useAsync";

import { addCommentator, saveMatch } from "../api/apiFunctions";

const maxNumberOfCommentators = 3;
const CommentatorsPanel = ({ match, setMatch }) => {
  const [allCommentators, setAllCommentators] = useState();
  const [showAddCommentator, setShowAddCommentator] = useState(false);
  const [newCommentatorName, setNewCommentatorName] = useState("");

  const { response } = useFetch("/api/commentators/getAllCommentators");
  const { run } = useAsync();
  useEffect(() => {
    if (response && !allCommentators) {
      const matchCommentatorIds = match.commentators.map(
        (c) => c.commentatorId
      );
      setAllCommentators(
        response.filter((c) => !matchCommentatorIds.includes(c.commentatorId))
      );
    }
  }, [allCommentators, match.commentators, response]);

  const handleAddCommentator = () => {
    setShowAddCommentator(true);
  };

  const handleRemoveCommentator = ({ commentator }) => {
    addRemoveCommentatorToMatch({ commentator, actionType: "remove" });
  };

  const addRemoveCommentatorToMatch = ({ commentator, actionType }) => {
    const newMatch = {
      ...match,
      commentators:
        actionType === "remove"
          ? [
              ...match.commentators.filter(
                (c) => c.commentatorId !== commentator.commentatorId
              ),
            ]
          : [...match.commentators, commentator],
    };
    run(
      saveMatch({
        match: newMatch,
      })
    ).then(() => {
      setMatch(newMatch);
      setAllCommentators((state) =>
        actionType === "remove"
          ? [...state, commentator]
          : [
              ...state.filter(
                (c) => c.commentatorId !== commentator.commentatorId
              ),
            ]
      );
    });
  };
  const handleCreateCommentator = async () => {
    setShowAddCommentator(false);
    setNewCommentatorName("");
    await run(addCommentator({ commentatorName: newCommentatorName })).then(
      (commentator) => {
        addRemoveCommentatorToMatch({ commentator, actionType: "add" });
      }
    );
  };
  const handleSelectCommentator = ({ commentator }) => {
    setShowAddCommentator(false);
    addRemoveCommentatorToMatch({ commentator, actionType: "add" });
  };

  return (
    <Container>
      {match.commentators.length > 0 && <Header>Match commentators</Header>}
      {match.commentators.map((commentator, index) => {
        return (
          <PanelRow accent={index % 2 === 0} key={commentator.commentatorId}>
            <CommentatorName>{commentator.name}</CommentatorName>
            <MetaButton
              onClick={() => handleRemoveCommentator({ commentator })}
            >
              <IconWrapper size={22}>
                <DeleteIcon />
              </IconWrapper>
              <ButtonText>Remove</ButtonText>
            </MetaButton>
          </PanelRow>
        );
      })}
      {!showAddCommentator &&
        match.commentators.length < maxNumberOfCommentators && (
          <PanelRow>
            <MetaButton onClick={handleAddCommentator}>
              <IconWrapper size={22}>
                <AddIcon />
              </IconWrapper>
              <ButtonText>Add match commentator</ButtonText>
            </MetaButton>
          </PanelRow>
        )}
      {showAddCommentator &&
        match.commentators.length < maxNumberOfCommentators && (
          <AddCommentatorSection>
            {allCommentators &&
              allCommentators.map((commentator, index) => {
                return (
                  <PanelRow
                    accent={index % 2 === 0}
                    key={commentator.commentatorId}
                  >
                    <CommentatorName>{commentator.name}</CommentatorName>
                    <MetaButton
                      onClick={() =>
                        handleSelectCommentator({
                          commentator,
                        })
                      }
                    >
                      <IconWrapper size={22}>
                        <AddIcon />
                      </IconWrapper>
                      <ButtonText>Select</ButtonText>
                    </MetaButton>
                  </PanelRow>
                );
              })}
            <PanelRow>
              <InputLabel>Create:</InputLabel>
              <Input
                type="text"
                value={newCommentatorName}
                onChange={(e) => {
                  e.stopPropagation();
                  setNewCommentatorName(e.target.value);
                }}
                width="200px"
              />
              {newCommentatorName && (
                <MetaButton onClick={handleCreateCommentator}>
                  <IconWrapper size={22}>
                    <SaveIcon />
                  </IconWrapper>
                  <ButtonText>Save</ButtonText>
                </MetaButton>
              )}
            </PanelRow>
          </AddCommentatorSection>
        )}
    </Container>
  );
};

export default CommentatorsPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 3px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity40};
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
    background: ${(props) =>
      props.colour || props.theme.colours.blackOpacity80};
    color: ${(props) => props.textColour || props.theme.colours.whiteOpacity80};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  color: ${(props) => props.textColour || props.theme.colours.whiteOpacity60};
  background: ${(props) => props.colour || props.theme.colours.blackOpacity60};
  cursor: pointer;
  margin-right: 5px;
  user-select: none;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin-right: 5px;
  user-select: none;
`;

const AddCommentatorSection = styled.div`
  display: flex;
  flex-direction: column;
  border-top: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
`;

const CommentatorName = styled.div`
  display: flex;
  margin-right: 5px;
  width: 50%;
`;

const Header = styled(PanelRow)`
  display: flex;
`;

const Input = styled.input`
  display: flex;
  justify-content: center;
  flex-direction: column;
  height: 32px;
  padding: 4px;
  margin-right: 5px;
  width: ${(props) => props.width};
  outline: none;
  color: white;
  background-color: transparent;
  border-color: ${(props) => props.theme.colours.whiteOpacity20};
  border-radius: 3px;
  &:focus {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
`;

const InputLabel = styled.div`
  display: flex;
  white-space: nowrap;
  margin-right: 5px;
`;
