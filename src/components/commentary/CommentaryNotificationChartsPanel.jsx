import React from "react";
import styled from "styled-components";
import SpriteIcon from "components/common/SpriteIcon";
import { formatPlayerPitchTime } from "utils/formatText";

const CommentaryNotificationChartsPanel = ({
  actions,
  teams,
  commentaryData,
  matchPeriodObject,
  showPeriodResults = false,
}) => {
  const { showTeamColours } = commentaryData;
  const lastAction = showPeriodResults
    ? actions.findLast((a) => a.matchPeriod === matchPeriodObject.matchPeriodId)
    : actions[actions.length - 1];
  if (!lastAction) return null;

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
    lastAction.type === "score"
      ? teams.find((t) => t.teamId === lastAction.teamId)
      : null;

  const substitutionTeam =
    lastAction.type === "substitution"
      ? teams.find((t) => t.teamId === lastAction.substitutionTeamId)
      : null;

  const showScoreInPeriod =
    !showPeriodResults && ["comment", "score"].includes(lastAction.type);

  const periodTime =
    lastAction.matchTimeSeconds -
    (lastAction.matchPeriod - 1) * lastAction.periodDuration;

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

  return (
    <Container>
      <TopRow>
        <ActionWrapper>
          <ActionType>{actionText(lastAction.type)}</ActionType>
          {actionTeam && (
            <>
              <SpriteIcon item={actionTeam} height={20} />
              <ActionTeamName>{actionTeam.teamName}</ActionTeamName>
            </>
          )}
        </ActionWrapper>
      </TopRow>
      <CenteredRow>
        <ActionWrapper>
          <MatchTime>
            {`Match time: ${formatPlayerPitchTime(
              showPeriodResults ? periodTime : lastAction.matchTimeSeconds
            )}`}
          </MatchTime>
          {showScoreInPeriod && (
            <ScoreInPeriodText>{`Score in period: ${leftTeamPeriodGoals}-${rightTeamPeriodGoals}`}</ScoreInPeriodText>
          )}
        </ActionWrapper>
      </CenteredRow>

      <Row>
        <LeftTeam>
          <LeftTeamName>{teams[0].teamName}</LeftTeamName>
          <SpriteIcon item={teams[0]} height={22} />
        </LeftTeam>
        <ScoreToken
          colour={showTeamColours ? teams[0].colour : null}
          textColour={showTeamColours ? teams[0].textColour : null}
        >
          {showPeriodResults ? leftTeamPeriodGoals : leftTeamGoals}
        </ScoreToken>
        <ScoreToken
          colour={showTeamColours ? teams[1].colour : null}
          textColour={showTeamColours ? teams[1].textColour : null}
        >
          {showPeriodResults ? rightTeamPeriodGoals : rightTeamGoals}
        </ScoreToken>
        <RightTeam>
          <SpriteIcon item={teams[1]} height={28} />
          <RightTeamName>{teams[1].teamName}</RightTeamName>
        </RightTeam>
      </Row>
    </Container>
  );
};

export default CommentaryNotificationChartsPanel;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  align-items: center;
  padding-top: 10px;
  position: relative;
`;

const TopRow = styled.div`
  display: flex;
  align-items: center;
  padding: 3px 0;
  position: absolute;
  top: -30px;
  right: 0;
  left: 0;
`;

const Row = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  padding: 5px 0;
  font-size: ${(props) => props.theme.commentary.fontSizes.text2}px;
  background-color: ${(props) => props.theme.colours.panelRowBackgroundAccent};
  border-bottom: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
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

const LeftTeam = styled.div`
  display: flex;
  flex: 1;
  padding: 0 5px;
  align-items: center;
`;

const RightTeam = styled.div`
  display: flex;
  flex: 1;
  padding: 0 5px;
  align-items: center;
`;

const LeftTeamName = styled.div`
  display: flex;
  margin-left: auto;
  padding: 0 5px;
  overflow: hidden;
  text-wrap: nowrap;
  text-overflow: ellipsis;
`;

const RightTeamName = styled.div`
  display: flex;
  margin-right: auto;
  padding: 0 5px;
  overflow: hidden;
  text-wrap: nowrap;
  text-overflow: ellipsis;
`;

const ScoreToken = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 2px;
  margin-right: 5px;
  border-radius: 3px;
  color: ${(props) => props.textColour};
  background-color: ${(props) => props.colour};
  justify-content: center;
  align-items: center;
  position: relative;
`;
