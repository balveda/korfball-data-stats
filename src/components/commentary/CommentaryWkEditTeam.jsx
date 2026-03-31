import React, { useRef, useEffect } from "react";
import styled from "styled-components";

import { Save } from "@styled-icons/material/Save";
import { Cancel } from "@styled-icons/material/Cancel";

import SpriteIcon from "components/common/SpriteIcon";

const CommentaryWkEditTeam = ({
  editTeam: team,
  handleSaveTeam,
  handleSetEditTeam,
}) => {
  const nameInput = useRef(null);
  useEffect(() => {
    nameInput.current.focus();
  }, []);
  return (
    <Container>
      <TeamHeader>
        <SpriteIcon item={team} height={22} />
        <TeamName>{team.team_name ? team.team_name : team.teamName}</TeamName>
      </TeamHeader>
      <TeamHeader>
        <Label>Display name:</Label>
        <NameInput
          value={team.teamName}
          onChange={(e) =>
            handleSetEditTeam({ ...team, teamName: e.target.value })
          }
          ref={nameInput}
        />
      </TeamHeader>
      <ButtonRow alignRight>
        <LeftButtons>
          <MetaButton onClick={() => handleSetEditTeam(null)}>
            <CancelIcon />
            <ButtonText>Cancel</ButtonText>
          </MetaButton>
          <MetaButton onClick={() => handleSaveTeam(team)}>
            <SaveIcon />
            <ButtonText>Save</ButtonText>
          </MetaButton>
        </LeftButtons>
      </ButtonRow>
    </Container>
  );
};

export default CommentaryWkEditTeam;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  background-color: ${(props) => props.theme.commentary.colours.mainBackground};
  color: ${(props) => props.theme.commentary.colours.mainTextColour};
  padding-bottom: 20px;
  width: 100%;
  margin: 10px auto;
  position: absolute;
  top: 0;
  left: 0;
  flex-grow: 1;
  min-height: 100vh;
  z-index: 20000;
`;

const TeamHeader = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  position: relative;
  margin-bottom: 10px;
  padding-top: 5px;
  padding-left: 10px;
`;

const TeamName = styled.div`
  display: flex;
  font-size: "30px";
  margin-left: 10px;
`;

const NameInput = styled.input`
  display: flex;
  justify-content: center;
  flex-direction: column;
  height: 40px;
  padding: 4px 10px;
  width: 100%;
  outline: none;
  color: white;
  background-color: transparent;
  margin-right: 40px;
  border-color: ${(props) => props.theme.colours.whiteOpacity20};
  border-radius: 3px;
  &:focus {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
`;

const ButtonRow = styled.div`
  display: flex;
  flex-direction: row;
  padding: 10px;
  justify-content: ${(props) => (props.alignRight ? "right" : "left")};
  align-items: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const LeftButtons = styled.div`
  display: flex;
  align-items: center;
  margin-left: auto;
`;

const MetaButton = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  text-decoration: none;
  &:hover {
    border: 2px solid ${(props) => props.theme.colours.buttonBorderActive};
    opacity: ${(props) => (props.active ? 1 : 0.8)};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
  padding-left: 3px;
  opacity: ${(props) => (props.active ? 1 : 0.7)};
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  border: ${(props) =>
    props.active
      ? `2px solid ${props.theme.commentary.colours.buttonBorderActive}`
      : "2px solid transparent"};
  user-select: none;
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  margin: 2px;
  text-decoration: none;
  width: ${(props) => (props.width ? props.width : null)};
`;

const SaveIcon = styled(Save)`
  border-radius: 50%;
  cursor: pointer;
  width: ${(props) => props.theme.commentary.fontSizes.text4}px;
  height: ${(props) => props.theme.commentary.fontSizes.text4}px;
`;

const CancelIcon = styled(Cancel)`
  border-radius: 50%;
  cursor: pointer;
  width: ${(props) => props.theme.commentary.fontSizes.text4}px;
  height: ${(props) => props.theme.commentary.fontSizes.text4}px;
`;

const Label = styled.div`
  display: flex;
  margin-right: 5px;
  width: 120px;
`;
