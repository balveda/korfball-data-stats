import React from "react";
import styled from "styled-components";
import SpriteIcon from "./SpriteIcon";
import CustomIcon from "./CustomIcon";

import { getOptionLabel } from "../../data/dataLabels";

const CompetitionToken = ({ competition, fontSize = 16, active, onClick }) => {
  if (!competition) return null;
  return (
    <CompetitionWrapper
      colour={competition.colour}
      textColour={competition.textColour}
      active={active}
      onClick={onClick}
    >
      <SpriteIcon item={competition} height={22} />
      <CompetitionName fontSize={fontSize}>
        {competition.competitionTitle}
      </CompetitionName>
    </CompetitionWrapper>
  );
};

const TeamToken = ({
  team,
  height = null,
  fontSize = null,
  showFullName = false,
}) => {
  if (!team) return null;
  return (
    <TeamWrapper>
      <SpriteIcon item={team} height={height ? height : 16} />
      <TeamName
        colour={team.colour}
        textColour={team.textColour}
        fontSize={fontSize}
      >
        {showFullName
          ? team.teamName
          : team.teamNameShort
          ? team.teamNameShort
          : team.teamName}
      </TeamName>
    </TeamWrapper>
  );
};

const TeamTokenReversed = ({ team, height = null, fontSize = 16 }) => {
  if (!team) return null;
  return (
    <TeamWrapper>
      <TeamName
        colour={team.colour}
        textColour={team.textColour}
        fontSize={fontSize}
      >
        {team.teamNameShort ? team.teamNameShort : team.teamName}
      </TeamName>
      <SpriteIcon item={team} height={height ? height : 16} />
    </TeamWrapper>
  );
};

const KeyTeamToken = ({ team, height = null, fontSize = null, colour }) => {
  if (!team) return null;
  return (
    <KeyTeamWrapper bottomBorder={colour} left right>
      <SpriteIcon item={team} height={height ? height : 16} />
      <TeamName
        colour={team.colour}
        textColour={team.textColour}
        fontSize={fontSize}
      >
        {team.teamNameShort ? team.teamNameShort : team.teamName}
      </TeamName>
    </KeyTeamWrapper>
  );
};

const ActionTypeToken = ({ action }) => {
  return <ActionType>{getOptionLabel(action.actionType)}</ActionType>;
};

const ResumeToken = ({ team }) => {
  return (
    <ActionType>
      <CustomIcon iconType="whistle" size={15} fill="#fff" stroke="#000" />
      <CustomIcon iconType="clockRunning" size={15} fill="#fff" stroke="#000" />
      <Text>match resumed</Text>
      <TeamToken team={team} />
    </ActionType>
  );
};

const TimeOutToken = ({ action, teams }) => {
  const team = teams.find((t) => t.teamId === action.timeOutTeamId);
  return (
    <ActionType>
      <CustomIcon iconType="timeOut" size={15} fill="#fff" stroke="#000" />
      <Text>time out</Text>
      <TeamToken team={team} />
    </ActionType>
  );
};

const ShotTypeToken = ({ action }) => {
  return <TextTokenWrapper>{getOptionLabel(action.shotType)}</TextTokenWrapper>;
};

const ActionCommentToken = ({ action }) => {
  return <ActionComment>{action.comment}</ActionComment>;
};

const HitKorfOutcomeToken = ({ action }) => {
  switch (action.shotOutcome) {
    case "missed":
      return <HitKorfOutcome>no reset</HitKorfOutcome>;
    case "hit":
      return <HitKorfOutcome>reset</HitKorfOutcome>;
    case "goal":
      return <HitKorfOutcome>goal</HitKorfOutcome>;
    default:
      return null;
  }
};

const CardToken = ({ action }) => {
  return (
    <CardWrapper>
      <Card>{`${action.cardType} card`}</Card>
    </CardWrapper>
  );
};

const ShotPossessionToken = ({ action, teams }) => {
  switch (action.shotPossessionFinal) {
    case "lost":
    case "retained": {
      const team = teams.find((t) => t.teamId === action.shotPossessionTeamId);
      return team ? (
        <ShotOutcome colour={team.colour} textColour={team.textColour}>
          {action.shotPossessionTeamId === action.attackTeamId
            ? "retained"
            : "ball lost"}
        </ShotOutcome>
      ) : null;
    }
    case "referee":
      return (
        <ShotOutcome colour="black" textColour="white" border="white">
          referee
        </ShotOutcome>
      );
    default:
      return null;
  }
};

const SubCountToken = ({ action, actions, teams }) => {
  const substitutionTeamId = action.substitutionTeamId;
  const team = teams.find((t) => t.teamId === substitutionTeamId);
  const subCount = actions.reduce((acc, val) => {
    return val.actionType === "substitution" &&
      val.substitutionTeamId === substitutionTeamId &&
      val.actionIndex <= action.actionIndex
      ? acc + 1
      : acc;
  }, 0);
  return (
    <SubCount
      colour={team.colour}
      textColour={team.textColour}
    >{`Sub ${subCount}`}</SubCount>
  );
};

const RequestToken = ({ currentInputObject }) => {
  return <RequestText>{currentInputObject.inputLabel}</RequestText>;
};

const TextToken = ({ text }) => {
  return <TextTokenWrapper>{getOptionLabel(text)}</TextTokenWrapper>;
};

const WhistleTypeToken = ({ action, teams }) => {
  const team = teams.find((t) => t.teamId === action.possessionTeamId);
  return (
    <WhistleWrapper>
      <CustomIcon iconType="whistle" size={18} fill="#fff" stroke="#000" />
      <CustomIcon
        iconType={action.clockStatus}
        size={18}
        fill="#fff"
        stroke="#000"
      />
      <WhistleType>{getOptionLabel(action.whistleType)} to</WhistleType>
      <TeamToken team={team} />
    </WhistleWrapper>
  );
};

const StealToken = ({ action, teams }) => {
  const team = teams.find((t) => t.teamId === action.possessionTeamId);
  return (
    <TeamWrapper>
      <CustomIcon iconType="steal" size={15} fill="#fff" stroke="#000" />
      <Text>steal by</Text>
      <TeamToken team={team} />
    </TeamWrapper>
  );
};

const NewAttackToken = ({ action, teams }) => {
  const team = teams.find((t) => t.teamId === action.defenceTeamId);
  return (
    <TeamWrapper>
      <CustomIcon iconType="ballOver" size={15} fill="#fff" stroke="#000" />
      <Text>new attack</Text>
      <TeamToken team={team} />
    </TeamWrapper>
  );
};

const PlayerToken = ({
  player: propsPlayer,
  logoHeight,
  players,
  action,
  match,
  teams,
}) => {
  let player;
  if (!propsPlayer) {
    const shootingPlayerWkPlayerId = match.playerLookUp.reduce((acc, val) => {
      return !acc && val.playerId === action.shootingPlayerId
        ? val.wkPlayerId
        : acc;
    }, null);
    player = players.find((p) => p.clonePlayerId === shootingPlayerWkPlayerId);
  } else {
    player = propsPlayer;
  }
  const team = teams.find(
    (t) => t.teamId === player.teamId || t.teamId === player.wkTeamId
  );
  const { height } = logoHeight ? logoHeight : { height: 16 };
  return (
    <PlayerWrapper>
      <SpriteIcon item={team} height={height} />
      {!!player.shirtNumber && <ShirtNumber>{player.shirtNumber}</ShirtNumber>}
      <Label>{player.playerName}</Label>
    </PlayerWrapper>
  );
};

const CoachToken = ({ team }) => {
  return (
    <PlayerWrapper>
      <SpriteIcon item={team} height={16} />
      <TeamName colour={team.colour} textColour={team.textColour} fontSize={16}>
        {team.teamNameShort ? team.teamNameShort : team.teamName}
      </TeamName>
      <Label>Coach</Label>
    </PlayerWrapper>
  );
};

const TeamFilterToken = ({ team, active, onFilter }) => {
  return (
    <TeamFilterWrapper active={active} onClick={() => onFilter(team)}>
      <SpriteIcon item={team} height={16} />
      <TeamName colour={team.colour} textColour={team.textColour}>
        {team.teamName ? team.teamName : ` `}
      </TeamName>
    </TeamFilterWrapper>
  );
};

const TeamDivisionToken = ({ label, division, team, active, onFilter }) => {
  return (
    <TeamFilterWrapper active={active} onClick={() => onFilter(division)}>
      <TeamName colour={team.colour} textColour={team.textColour}>
        {label}
      </TeamName>
    </TeamFilterWrapper>
  );
};

const DivisionToken = ({ team, short, logoHeight }) => {
  return (
    <DivisionTokenWrapper>
      <SpriteIcon item={team} height={logoHeight ? logoHeight : 16} />
      <Label left>{`${short ? team.teamNameShort : team.teamName}`}</Label>
    </DivisionTokenWrapper>
  );
};

const PlayersSubToken = ({ action, players, teams }) => {
  const playerIn = players.find((p) => p.playerId === action.playerInId);
  const playerOut = players.find((p) => p.playerId === action.playerOutId);
  return (
    <SubsWrapper>
      {playerOut && PlayerToken({ player: playerOut, teams })}
      {playerIn && <TextTokenWrapper>off for</TextTokenWrapper>}
      {playerIn && PlayerToken({ player: playerIn, teams })}
    </SubsWrapper>
  );
};

export {
  PlayerToken,
  TeamToken,
  HitKorfOutcomeToken,
  PlayersSubToken,
  ActionTypeToken,
  ShotPossessionToken,
  SubCountToken,
  DivisionToken,
  ActionCommentToken,
  RequestToken,
  ShotTypeToken,
  TextToken,
  TeamDivisionToken,
  CardToken,
  WhistleTypeToken,
  TeamFilterToken,
  ResumeToken,
  StealToken,
  NewAttackToken,
  TimeOutToken,
  KeyTeamToken,
  CoachToken,
  CompetitionToken,
  TeamTokenReversed,
};

const CompetitionWrapper = styled.div`
  display: flex;
  align-items: center;
  padding: 1px;
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
  margin: 5px;
  border-radius: 5px;
  border: ${(props) =>
    props.active
      ? `1px solid ${props.theme.colours.whiteOpacity60}`
      : "1px solid transparent"};
`;

const CompetitionName = styled.div`
  display: flex;
`;

const TextTokenWrapper = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  margin-left: 5px;
  opacity: 0.6;
`;

const RequestText = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  margin-left: 5px;
  font-size: 28px;
`;

const PlayerWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-left: 5px;
  flex-wrap: nowrap;
  user-select: none;
`;

const Label = styled.div`
  display: flex;
  flex-direction: row;
  margin-left: 5px;
  align-items: center;
  white-space: nowrap;
`;

const TeamWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  ${({ bottomBorder }) =>
    bottomBorder &&
    `border-bottom: 3px solid ${(props) => props.bottomBorder};
  `}
  user-select: none;
`;

const KeyTeamWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-bottom: 3px solid ${(props) => props.bottomBorder};
  margin-right: ${(props) => (props.left ? "5px" : "")};
  margin-left: ${(props) => (props.right ? "5px" : "")};
`;

const TeamFilterWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-left: 5px;
  opacity: ${(props) => (props.active ? 0.9 : 0.5)};
  cursor: pointer;
  &:hover {
    opacity: 1;
  }
`;

const TeamName = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  padding: 0 2px;
  margin: 2px 2px 2px 4px;
  white-space: nowrap;
  ${(props) => props.fontSize && `font-size:  ${props.fontSize}px`}
`;

const CardWrapper = styled.div`
  display: flex;
  align-items: center;
`;

const Card = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  margin: 2px 0;
  padding: 2px;
`;

const WhistleWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  color: white;
  margin-left: 5px;
`;

const WhistleType = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  background-color: ${(props) => props.theme.colours.black};
  margin: 2px 5px;
  padding: 2px;
`;

const SubsWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-left: 5px;
`;

const DivisionTokenWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-left: 5px;
`;

const ShotOutcome = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
  border: ${(props) => (props.border ? `1px solid ${props.border}` : "")}
  margin: 2px 0;
  padding: 2px;
  margin-left: 5px;
`;

const SubCount = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
  margin: 2px 0;
  padding: 2px;
  border-radius: 3px;
`;

const HitKorfOutcome = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  opacity: 0.6;
  margin-left: 5px;
`;

const ActionType = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  margin-left: 5px;
`;

const ActionComment = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
  margin-left: 5px;
`;

const ShirtNumber = styled.div`
  display: flex;
  justify-content: center;
  margin-left: 5px;
`;

const Text = styled.div`
  display: flex;
  margin: 0 5px;
`;
