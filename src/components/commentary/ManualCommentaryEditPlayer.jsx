import React, { useState, useRef, useEffect } from 'react';
import styled, { useTheme } from 'styled-components';

import { Close } from '@styled-icons/material/Close';
import { Save } from '@styled-icons/material/Save';
import { Cancel } from '@styled-icons/material/Cancel';
import { ChangeCircle } from '@styled-icons/material/ChangeCircle';
import { ReactComponent as Male } from '../../assets/icons/male.svg';
import { ReactComponent as Female } from '../../assets/icons/female.svg';

import ModalContainer from './base/ModalContainer';
import ConfirmationDialog from '../common/ConfirmationDialog';
import SpriteIcon from '../common/SpriteIcon';

import { SAVE_MANUAL_PLAYER_NAME_AND_NUMBER_TO_LOCAL } from '../../hooks/commentary/commentaryDataTypes';

const ManualCommentaryEditPlayer = ({
  activePlayer,
  dispatchCommentaryData,
  commentaryData,
  players,
  handleCloseActivePlayer,
  teams,
  showFullScreen,
}) => {
  const currentTheme = useTheme();
  const numberInput = useRef(null);
  const nameInput = useRef(null);
  const [playerGender, setPlayerGender] = useState(activePlayer.playerGender);
  const [showConfirmationDialog, setShowConfirmationDialog] = useState(false);
  const localPlayerObject = commentaryData.players.find(
    (p) => p.playerId === activePlayer.playerId,
  );
  const [updatedName, setUpdatedName] = useState(
    localPlayerObject ? localPlayerObject.playerName : activePlayer.playerName,
  );
  const [updatedNumber, setUpdatedNumber] = useState(activePlayer.shirtInteger);

  const isNewPlayer = players.reduce((acc, val) => {
    return val.playerId === activePlayer.playerId ? false : acc;
  }, true);

  const team = teams.find((t) => t.teamId === activePlayer.teamId);

  useEffect(() => {
    if (!activePlayer.shirtInteger) {
      numberInput.current.focus();
    } else {
      nameInput.current.focus();
    }
  }, [activePlayer.shirtInteger]);

  const handleSaveClick = () => {
    console.log('save click', {
      ...activePlayer,
      shirtInteger: updatedNumber ? parseInt(updatedNumber, 10) : 0,
      playerName: updatedName.trim(),
    });
    dispatchCommentaryData({
      type: SAVE_MANUAL_PLAYER_NAME_AND_NUMBER_TO_LOCAL,
      payload: {
        ...activePlayer,
        playerName: updatedName.trim(),
      },
    });

    handleCloseActivePlayer();
  };

  const handleChangeGender = () => {
    setShowConfirmationDialog(true);
  };

  const handleConfirmChange = (confirm) => {
    if (confirm) {
      setPlayerGender((state) => (state === 'male' ? 'female' : 'male'));
    }
    setShowConfirmationDialog(false);
  };

  const confirmChangeGenderText = `Are you sure you want to convert ${
    activePlayer.playerName
  } to ${
    playerGender === 'male' ? 'female' : 'male'
  }? Change will happen after save.`;

  const isValidNumber =
    !players.find(
      (p) =>
        p.playerId !== activePlayer.playerId &&
        p.shirtInteger === updatedNumber &&
        p.teamId === activePlayer.teamId,
    ) && updatedNumber;

  const numberValidationText = isValidNumber
    ? ''
    : updatedNumber
    ? '** Not unique'
    : '** Set number';

  console.log('manual commmentary active player');

  return (
    <>
      <ModalContainer
        showFullScreen={showFullScreen}
        maxWidth={600}
        closeFunction={handleCloseActivePlayer}
        zIndex={9999999}
      >
        <Container>
          <CloseIcon onClick={handleCloseActivePlayer} />
          <TopRow>
            <TeamToken
              team={team}
              logoHeight={currentTheme.commentary.fontSizes.text1}
              showRightSide={false}
            />
            {players.length > 0 && isNewPlayer && (
              <TitleText>{`Add new ${activePlayer.playerGender} player`}</TitleText>
            )}
            {players.length > 0 && !isNewPlayer && (
              <TitleText>{`Edit player: ${activePlayer.playerName}`}</TitleText>
            )}
          </TopRow>

          <ModalRow>
            <PlayerToken
              player={{
                ...activePlayer,
                playerName: updatedName,
                shirtInteger: updatedNumber,
                playerGender: playerGender,
              }}
              teams={teams}
            />
          </ModalRow>

          <ModalRow>
            <Label>Number</Label>
            <NumberInput
              value={updatedNumber}
              onChange={(e) => setUpdatedNumber(parseInt(e.target.value))}
              type="number"
              min={0}
              ref={numberInput}
            />
            <NumberValidation valid={isValidNumber}>
              {numberValidationText}
            </NumberValidation>
          </ModalRow>

          <ModalRow>
            <Label>Name:</Label>
            <NameInput
              value={updatedName}
              onChange={(e) => setUpdatedName(e.target.value)}
              ref={nameInput}
            />
          </ModalRow>
          <ButtonRow alignRight>
            {!isNewPlayer && (
              <MetaButton onClick={handleChangeGender}>
                <ChangeGenderIcon />
                <ButtonText>Change gender</ButtonText>
              </MetaButton>
            )}
            <LeftButtons>
              <MetaButton onClick={handleCloseActivePlayer}>
                <CancelIcon />
                <ButtonText>Cancel</ButtonText>
              </MetaButton>
              <MetaButton onClick={handleSaveClick}>
                <SaveIcon />
                <ButtonText>Save</ButtonText>
              </MetaButton>
            </LeftButtons>
          </ButtonRow>
        </Container>
      </ModalContainer>
      {showConfirmationDialog && (
        <ConfirmationDialog
          confirmationFunction={handleConfirmChange}
          confirmationQuestion={confirmChangeGenderText}
        />
      )}
    </>
  );
};

export default ManualCommentaryEditPlayer;

const PlayerToken = ({ player }) => {
  return (
    <PlayerWrapper>
      <GenderIconWrapper>
        {player.playerGender === 'male' ? (
          <MaleIcon width={24} height={24} />
        ) : (
          <FemaleIcon width={24} height={24} />
        )}
      </GenderIconWrapper>
      {!!player.shirtInteger && (
        <ShirtNumber>{player.shirtInteger}</ShirtNumber>
      )}
      <PlayerName>{player.playerName}</PlayerName>
    </PlayerWrapper>
  );
};

const TeamToken = ({ team, showRightSide, logoHeight }) => {
  if (!team) return null;
  return (
    <TeamWrapper
      align={showRightSide ? 'left' : 'right'}
      showRightSide={showRightSide}
    >
      <SpriteIcon item={team} height={logoHeight} />
      <TeamName>{team.teamName}</TeamName>
    </TeamWrapper>
  );
};

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  line-height: 1.3;a
`;

const TeamWrapper = styled.div`
  display: flex;
  align-items: center;
  margin: 10px;
  flex-direction: ${(props) => (props.showRightSide ? 'row-reverse' : 'row')};
  border-radius: 5px;
`;

const TeamName = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  white-space: nowrap;
  padding: 5px;
`;

const NumberValidation = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-left: 10px;
  opacity: 0.8;
  color: ${(props) =>
    props.valid
      ? props.theme.commentary.colours.modalText
      : props.theme.commentary.colours.modalWarningText};
`;

const TopRow = styled.div`
  display: flex;
  flex-direction: row;
  margin-bottom: 10px;
  padding: 5px;
  align-items: center;
  border-bottom: 1px solid
    ${(props) => props.theme.commentary.colours.modalDivider};
  flex-wrap: wrap;
`;

const ModalRow = styled.div`
  display: flex;
  flex-direction: row;
  padding: 10px;
  align-items: center;
`;

const ButtonRow = styled.div`
  display: flex;
  flex-direction: row;
  padding: 10px;
  justify-content: ${(props) => (props.alignRight ? 'right' : 'left')};
  align-items: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
`;

const LeftButtons = styled.div`
  display: flex;
  align-items: center;
  margin-left: auto;
`;

const TitleText = styled.div`
  display: flex;
  flex-direction: row;
  padding: 10px;
  width: 100%;
`;

const Label = styled.div`
  display: flex;
  margin-right: 5px;
`;

const CloseIcon = styled(Close)`
  position: absolute;
  top: 18px;
  right: 14px;
  z-index: 100000;
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
  color: ${(props) => props.theme.colours.buttonTextColour};
  border-radius: 50%;
  cursor: pointer;
  width: 44px;
  height: 44px;
  opacity: 0.8;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.buttonBorderActive};
    opacity: 0.9;
  }
  padding: 2px;
`;

const PlayerWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 0 auto;
  flex-wrap: nowrap;
  color: ${(props) => props.textColour};
  background-color: ${(props) => props.colour};
  border-radius: 5px;
  padding: 10px;
`;

const PlayerName = styled.div`
  display: flex;
  flex-direction: row;
  margin-left: 5px;
  align-items: center;
`;

const ShirtNumber = styled.div`
  display: flex;
  justify-content: center;
  margin: 0 10px;
`;

const GenderIconWrapper = styled.div`
  display: flex;
  color: ${(props) => props.theme.commentary.colours.mainTextColour};
`;

const NameInput = styled.input`
  display: flex;
  justify-content: center;
  flex-direction: column;
  height: 40px;
  padding: 4px;
  width: 100%;
  outline: none;
  color: white;
  background-color: transparent;
  border-color: ${(props) => props.theme.colours.whiteOpacity20};
  border-radius: 3px;
  &:focus {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
`;

const NumberInput = styled.input`
  display: flex;
  justify-content: center;
  flex-direction: column;
  height: 40px;
  padding: 4px;
  width: 100px;
  outline: none;
  color: white;
  background-color: transparent;
  border-color: ${(props) => props.theme.colours.whiteOpacity20};
  border-radius: 3px;
  &:focus {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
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
      : '2px solid transparent'};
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

const ChangeGenderIcon = styled(ChangeCircle)`
  border-radius: 50%;
  cursor: pointer;
  width: ${(props) => props.theme.commentary.fontSizes.text4}px;
  height: ${(props) => props.theme.commentary.fontSizes.text4}px;
`;

const MaleIcon = styled(Male)`
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
  fill: ${(props) => props.theme.commentary.colours.mainTextColour};
`;

const FemaleIcon = styled(Female)`
  width: ${(props) => props.width}px;
  height: ${(props) => props.height}px;
  fill: ${(props) => props.theme.commentary.colours.mainTextColour};
`;
