import React from "react";
import styled from "styled-components";

import SpriteIcon from "components/common/SpriteIcon";

const TeamToken = ({ team, height = null, showFullName = false }) => {
  if (!team) return null;
  return (
    <TeamWrapper>
      <SpriteIcon item={team} height={height ? height : 16} />
      <TeamName colour={team.colour} textColour={team.textColour}>
        {showFullName
          ? team.teamName
          : team.teamNameShort
          ? team.teamNameShort
          : team.teamName}
      </TeamName>
    </TeamWrapper>
  );
};

const CommentarySubsReport = ({
  teams,
  actions,
  dashboardElement,
  handleShowPlayer,
}) => {
  const switchedPlayers =
    dashboardElement.functions.getPlayersSubbedIntoOtherEnd({ actions });

  return (
    <Container>
      <TeamsSection>
        {teams.map((team) => {
          const numberOfSubs = actions.reduce((acc, val) => {
            return val.substitutionTeamId === team.teamId &&
              val.type === "substitution"
              ? acc + 1
              : acc;
          }, 0);
          const numberOfSubsString = `${numberOfSubs} ${
            numberOfSubs === 0
              ? "substitutions"
              : numberOfSubs === 1
              ? "substitution"
              : "substitutions"
          }`;
          return (
            <TeamSection key={team.teamId} accent>
              <TeamToken team={team} showFullName={true} fontSize={20} />
              <RightSide>{numberOfSubsString}</RightSide>
            </TeamSection>
          );
        })}
      </TeamsSection>
      <PlayersSection>
        {switchedPlayers.length > 0 && (
          <Row>Players that have switched divisions</Row>
        )}
        {switchedPlayers.map((player, index) => {
          const { playerPositions } = player;
          return (
            <PlayerSection key={player.playerId} accent={index % 2 === 0}>
              <PlayerWrapper
                onClick={() => handleShowPlayer({ playerId: player.playerId })}
              >
                <SpriteIcon
                  item={teams.find((t) => t.teamId === player.teamId)}
                  height={22}
                />
                <PlayerName>{player.playerName}</PlayerName>
              </PlayerWrapper>

              <RightSide>{`switched x${playerPositions.length - 1}`}</RightSide>
            </PlayerSection>
          );
        })}
      </PlayersSection>
    </Container>
  );
};

export default CommentarySubsReport;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 5px 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  @media (${(props) => props.theme.device.tablet}) {
    font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
    flex-direction: column;
  }
`;

const PlayerWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  user-select: none;
  overflow: hidden;
`;

const PlayerName = styled.span`
  display: inline-block;
  padding: 0 2px;
  margin: 2px 2px 2px 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
`;

const TeamWrapper = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  user-select: none;
  overflow: hidden;
`;

const TeamName = styled.div`
  padding: 0 2px;
  margin: 2px 2px 2px 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: inline-block;
`;

const RightSide = styled.div`
  display: flex;
  align-items: center;
  margin-left: auto;
  white-space: nowrap;
`;

const Row = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  padding: 5px 0;
  margin-bottom: 5px;
  align-items: center;
`;

const TeamsSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
  }
`;

const TeamSection = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  padding: 5px;
  margin: 5px;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  @media (${(props) => props.theme.device.tablet}) {
    width: 50%;
  }
`;

const PlayersSection = styled.div`
  display: flex;
  flex-direction: column;
  margin: 10px 5px 5px 5px;
`;

const PlayerSection = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  padding: 5px;
  margin-right: 15px;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
`;
