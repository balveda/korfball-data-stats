import React from "react";
import styled from "styled-components";
import CommentaryAction from "./CommentaryAction";

import SpriteIcon from "components/common/SpriteIcon";

import { formatPlayerPitchTime } from "utils/formatText";
import { getPlayerMatchTime } from "utils/commentaryHelperFunctions";

const percentage0 = (d) => (!isNaN(d) ? `${parseInt(d * 100, 10)}%` : "-");

const CommentaryPlayerMatch = ({
  match,
  players,
  teams,
  actions,
  playerId,
}) => {
  const player = players.find((p) => p.playerId === playerId);
  const homeTeam = teams.find((t) => t.teamId === match.homeTeamId);
  const awayTeam = teams.find((t) => t.teamId === match.awayTeamId);
  const lastActionTime = actions.length
    ? actions[actions.length - 1].matchTime
    : 0;
  const playerMatchTime = getPlayerMatchTime({ player, actions });
  return (
    <Container>
      <MatchRow accent>
        <LeftSide>
          <SpriteIcon item={homeTeam} height={16} />
          <TeamName left>{homeTeam.teamName}</TeamName>
        </LeftSide>
        <MiddleDiv>
          {match.start === 0 ? (
            <TimeDiv>
              <TimeText>{`${new Date(match.date).toLocaleString("en-GB", {
                hour: "numeric",
                minute: "numeric",
              })}`}</TimeText>
            </TimeDiv>
          ) : (
            <>
              <ScoreDiv>{match.homeScore}</ScoreDiv>
              <CenterScoreDiv>
                <ScoreDiv>-</ScoreDiv>
              </CenterScoreDiv>
              <ScoreDiv>{match.awayScore}</ScoreDiv>
            </>
          )}
        </MiddleDiv>
        <RightSide>
          <TeamName>{awayTeam.teamName}</TeamName>
          <SpriteIcon item={awayTeam} height={16} />
        </RightSide>
      </MatchRow>
      <PitchTime>{`On pitch time: ${formatPlayerPitchTime(playerMatchTime)} ${
        lastActionTime
          ? ` - ${percentage0(playerMatchTime / lastActionTime)}`
          : ""
      } `}</PitchTime>
      {actions
        .filter((a) => {
          return (
            a.playerInId === playerId ||
            a.playerOutId === playerId ||
            a.playerId === playerId
          );
        })
        .map((action, index) => {
          return (
            <CommentaryAction
              key={index}
              accent={index % 2}
              action={action}
              actions={actions}
              match={match}
              teams={teams}
              players={players}
            />
          );
        })}
      {!actions.find((a) => {
        return (
          a.playerInId === playerId ||
          a.playerOutId === playerId ||
          a.playerId === playerId
        );
      }) && <MatchRow>No recorded actions</MatchRow>}
    </Container>
  );
};

export default CommentaryPlayerMatch;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 3px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  margin: 0 auto;
  background-color: ${(props) => props.theme.colours.buttonBackground};
`;

const MatchRow = styled.div`
  display: flex;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
  color: ${(props) => props.theme.colours.mainColour};
  width: 100%;
  padding: 5px;
  align-items: center;
  justify-content: space-between;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
`;

const PitchTime = styled.div`
  display: flex;
  width: 100%;
  padding: 5px;
  align-items: center;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
`;

const LeftSide = styled.div`
  display: flex;
  width: 40%;
  align-items: center;
`;

const RightSide = styled.div`
  display: flex;
  width: 40%;
  align-items: center;
`;

const TeamName = styled.div`
  display: flex;
  width: 100%;
  justify-content: ${(props) => (props.left ? "flex-start" : "flex-end")};
  margin-left: ${(props) => (props.left ? "5px" : "auto")};
  padding: 5px;
`;

const MiddleDiv = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100px;
`;

const TimeDiv = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 5px auto;
`;

const TimeText = styled.div`
  display: flex;
`;

const ScoreDiv = styled.div`
  display: flex;
  margin: 5px;
`;

const CenterScoreDiv = styled.div`
  display: flex;
  flex: 1;
  justify-content: center;
`;
