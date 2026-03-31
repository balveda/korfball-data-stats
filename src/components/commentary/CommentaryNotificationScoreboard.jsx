import React from "react";
import styled from "styled-components";
import SpriteIcon from "components/common/SpriteIcon";
import { formatPlayerPitchTime } from "utils/formatText";

const CommentaryNotificationScoreboard = ({
  actions: allActions,
  teams,
  commentaryData,
  displayMatchPeriod,
  matchPeriodObjects,
  showPeriodResults = false,
  action,
}) => {
  const showTeamColours = commentaryData.showTeamColours;
  const matchPeriodObject =
    showPeriodResults && displayMatchPeriod && matchPeriodObjects
      ? displayMatchPeriod
      : matchPeriodObjects.length
      ? matchPeriodObjects[matchPeriodObjects.length - 1]
      : null;

  const actions = allActions.filter(
    (a) => a.wkActionIndex <= action.wkActionIndex
  );

  const leftTeamGoals = actions.reduce(
    (acc, val) =>
      val.type === "score" && val.teamId === teams[0].teamId ? acc + 1 : acc,
    0
  );
  const rightTeamGoals = actions.reduce(
    (acc, val) =>
      val.type === "score" && val.teamId === teams[1].teamId ? acc + 1 : acc,
    0
  );

  const leftTeamPeriodGoals = actions.reduce(
    (acc, val) =>
      val.type === "score" &&
      val.teamId === teams[0].teamId &&
      val.matchPeriod === matchPeriodObject.matchPeriodId
        ? acc + 1
        : acc,
    0
  );
  const rightTeamPeriodGoals = actions.reduce(
    (acc, val) =>
      val.type === "score" &&
      val.teamId === teams[1].teamId &&
      val.matchPeriod === matchPeriodObject.matchPeriodId
        ? acc + 1
        : acc,
    0
  );
  const scoringTeam =
    action.type === "score"
      ? teams.find((t) => t.teamId === action.teamId)
      : null;

  const substitutionTeam =
    action.type === "substitution"
      ? teams.find((t) => t.teamId === action.substitutionTeamId)
      : null;

  const showScoreInPeriod =
    !showPeriodResults && ["comment", "score"].includes(action.type);

  const periodTime =
    action.matchTimeSeconds - (action.matchPeriod - 1) * action.periodDuration;

  const actionText = (type) => {
    switch (type) {
      case "score":
        return "goal";
      case "comment":
        return null;
      default:
        return type;
    }
  };

  const actionTeam =
    scoringTeam || substitutionTeam
      ? scoringTeam
        ? scoringTeam
        : substitutionTeam
      : null;
  const showTopRow = actionTeam && actionText(action.type);
  return (
    <Container>
      {showTopRow && (
        <TopRow>
          <ActionWrapper>
            <ActionType>{actionText(action.type)}</ActionType>
            <SpriteIcon item={actionTeam} height={20} />
            <ActionTeamName>{actionTeam.teamName}</ActionTeamName>
          </ActionWrapper>
        </TopRow>
      )}
      <CenteredRow>
        <ActionWrapper>
          <MatchTime>
            {`Match time: ${formatPlayerPitchTime(
              showPeriodResults ? periodTime : action.matchTimeSeconds
            )}`}
          </MatchTime>
          {showScoreInPeriod && (
            <ScoreInPeriodText>{`Score in period: ${leftTeamPeriodGoals}-${rightTeamPeriodGoals}`}</ScoreInPeriodText>
          )}
        </ActionWrapper>
      </CenteredRow>

      <Scoreboard>
        <LeftSide>
          <LeftTeam>
            <LeftTeamName>{teams[0].teamName}</LeftTeamName>
            <LogoWrapper width={40}>
              <SpriteIcon item={teams[0]} height={22} />
            </LogoWrapper>
          </LeftTeam>
          <ScoreToken
            colour={showTeamColours ? teams[0].colour : null}
            textColour={showTeamColours ? teams[0].textColour : null}
          >
            {showPeriodResults ? leftTeamPeriodGoals : leftTeamGoals}
          </ScoreToken>
        </LeftSide>
        <RightSide>
          <ScoreToken
            colour={showTeamColours ? teams[1].colour : null}
            textColour={showTeamColours ? teams[1].textColour : null}
          >
            {showPeriodResults ? rightTeamPeriodGoals : rightTeamGoals}
          </ScoreToken>
          <RightTeam>
            <LogoWrapper width={40}>
              <SpriteIcon item={teams[1]} height={22} />
            </LogoWrapper>
            <RightTeamName>{teams[1].teamName}</RightTeamName>
          </RightTeam>
        </RightSide>
      </Scoreboard>
    </Container>
  );
};

export default CommentaryNotificationScoreboard;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  align-items: center;
  padding-top: 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text5}px;
  @media (${(props) => props.theme.device.tablet}) {
    font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  }
  max-width: 100%;
`;

const TopRow = styled.div`
  display: flex;
  align-items: center;
  padding: 3px 0;
  width: 100%;
`;

const Scoreboard = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  padding: 10px 0;
  font-size: ${(props) => props.theme.commentary.fontSizes.text2}px;
  background-color: ${(props) => props.theme.colours.panelRowBackgroundAccent};
  border-bottom: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  flex-direction: column;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
  }
`;

const LogoWrapper = styled.div`
  display: flex;
  width: ${(props) => props.width}px;
`;

const CenteredRow = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: center;
  padding: 3px 0;
`;

const ActionWrapper = styled.div`
  display: flex;
  align-items: center;
  margin: 0 auto;
`;

const ActionTeamName = styled.div`
  display: flex;
  padding: 0 5px;
`;

const ScoreInPeriodText = styled.div`
  display: flex;
  padding: 0 5px;
`;

const MatchTime = styled.div`
  display: flex;
  padding: 5px 10px;
`;

const ActionType = styled.div`
  display: flex;
  padding: 5px 10px;
  text-transform: uppercase;
`;

const LeftSide = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  width: 100%;
  justify-content: space-between;
`;

const RightSide = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  flex-direction: row-reverse;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
  }
  justify-content: space-between;
  width: 100%;
`;

const LeftTeam = styled.div`
  display: flex;
  align-items: center;
  flex-direction: row-reverse;
  padding: 0 5px;
  width: 100%;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row-reverse;
  }
`;

const RightTeam = styled.div`
  display: flex;
  padding: 0 5px;
  align-items: center;
  flex-direction: row;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row-reverse;
  }
`;

const LeftTeamName = styled.span`
  display: inline-block;
  padding: 0 5px;
  text-wrap: nowrap;
  width: 100%;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
`;

const RightTeamName = styled.span`
  display: inline-block;
  padding: 0 5px;
  text-wrap: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
`;
const ScoreToken = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 2px;
  margin-right: 5px;
  margin-left: 5px;
  border-radius: 3px;
  color: ${(props) => props.textColour};
  background-color: ${(props) => props.colour};
  justify-content: center;
  align-items: center;
  position: relative;
`;
