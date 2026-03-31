import SpriteIcon from "components/common/SpriteIcon";
import React from "react";
import styled from "styled-components";

// import SpriteIcon from "../components/common/SpriteIcon";

import { formatPlayerPitchTime, labelFormats } from "utils/formatText";

const MatchLeadingScore = ({
  teams,
  actions,
  lastAction,
  match,
  commentaryData,
  matchPeriods,
}) => {
  const { showTeamColours } = commentaryData;

  const sections = [];

  let currentLeadingTeamId = null;

  actions.forEach((a, index) => {
    const previousSection = sections[sections.length - 1];
    const actionLeadingTeamId =
      a.homeScore === a.awayScore
        ? null
        : a.homeScore > a.awayScore
        ? match.homeTeamId
        : match.awayTeamId;

    if (currentLeadingTeamId !== actionLeadingTeamId) {
      sections.push({
        startTime: previousSection ? previousSection.endTime : 0,
        endTime: a.matchTimeSeconds,
        homeScore: a.homeScore,
        awayScore: a.awayScore,
        leadingTeamId: currentLeadingTeamId,
      });
      currentLeadingTeamId = actionLeadingTeamId;
    }
    if (index === actions.length - 1) {
      sections.push({
        startTime: previousSection ? previousSection.endTime : 0,
        endTime: a.matchTimeSeconds,
        homeScore: a.homeScore,
        awayScore: a.awayScore,
        leadingTeamId: actionLeadingTeamId,
      });
    }
    return a;
  });

  const timeMatchWasLevel = actions
    .filter((a) => a.homeScore === a.awayScore)
    .reduce((acc, val) => acc + val.addToMatchTime, 0);

  const homeTeamTimeInLead = actions
    .filter((a) => a.homeScore > a.awayScore)
    .reduce((acc, val) => acc + val.addToMatchTime, 0);
  const awayTeamTimeInLead = actions
    .filter((a) => a.homeScore < a.awayScore)
    .reduce((acc, val) => acc + val.addToMatchTime, 0);

  const homeTeam = teams.find((t) => t.teamId === match.homeTeamId);
  const awayTeam = teams.find((t) => t.teamId === match.awayTeamId);
  const leadingTeamId =
    lastAction.homeScore === lastAction.awayScore
      ? null
      : lastAction.homeScore > lastAction.awayScore
      ? match.homeTeamId
      : match.awayTeamId;

  const maxTime = lastAction.matchTimeSeconds;

  const showChart =
    showTeamColours && homeTeamTimeInLead > 0 && awayTeamTimeInLead > 0;

  const markers = matchPeriods.map((matchPeriod, index) => {
    return {
      markerId: matchPeriod.matchPeriodId,
      width: `30%`,
      borderLeft: index === 0,
      borderRight: true,
      text: matchPeriod.shortLabel,
    };
  });

  return (
    <Container>
      <HeaderRow>
        <HeaderSection>
          <HeaderSectionLabel>Time score level:</HeaderSectionLabel>
          <HeaderSectionTime>{`${formatPlayerPitchTime(
            timeMatchWasLevel
          )} (${labelFormats.percentage0(
            timeMatchWasLevel / maxTime
          )})`}</HeaderSectionTime>
        </HeaderSection>
        <HeaderTeamsSection reverse={leadingTeamId === match.homeTeamId}>
          {homeTeamTimeInLead > 0 && (
            <HeaderSection>
              <SpriteIcon item={homeTeam} height={22} />
              <HeaderSectionLabel>{`${homeTeam.teamName}`}</HeaderSectionLabel>
              <HeaderSectionTime
                colour={showTeamColours ? homeTeam.colour : null}
                textColour={showTeamColours ? homeTeam.textColour : null}
              >{`${formatPlayerPitchTime(
                homeTeamTimeInLead
              )} (${labelFormats.percentage0(
                homeTeamTimeInLead / maxTime
              )})`}</HeaderSectionTime>
            </HeaderSection>
          )}
          {awayTeamTimeInLead > 0 && (
            <HeaderSection>
              <SpriteIcon item={awayTeam} height={22} />
              <HeaderSectionLabel>{`${awayTeam.teamName}`}</HeaderSectionLabel>
              <HeaderSectionTime
                colour={showTeamColours ? awayTeam.colour : null}
                textColour={showTeamColours ? awayTeam.textColour : null}
              >
                {`${formatPlayerPitchTime(
                  awayTeamTimeInLead
                )} (${labelFormats.percentage0(awayTeamTimeInLead / maxTime)})`}
              </HeaderSectionTime>
            </HeaderSection>
          )}
        </HeaderTeamsSection>
      </HeaderRow>
      {showChart && (
        <BarsWrapper>
          {sections.map((section, index) => {
            const leadingTeam = teams.find(
              (t) => t.teamId === section.leadingTeamId
            );
            return (
              <Bar
                key={index}
                colour={leadingTeam?.colour}
                addLeftCorner={section.addLeftCorner}
                addRightCorner={section.addRightCorner}
                width={`${
                  ((section.endTime - section.startTime) /
                    lastAction.matchTimeSeconds) *
                  100
                }%`}
              />
            );
          })}
          <MarkersPanel>
            {markers.map((marker) => {
              return (
                <Marker
                  key={marker.markerId}
                  borderLeft={marker.borderLeft}
                  borderRight={marker.borderRight}
                  width={marker.width}
                >
                  <MarkerText>{marker.text}</MarkerText>
                </Marker>
              );
            })}
          </MarkersPanel>
        </BarsWrapper>
      )}
    </Container>
  );
};

export default MatchLeadingScore;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 5px 10px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  @media (${(props) => props.theme.device.tablet}) {
    font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
  }
  ${"" /* border: 1px solid silver; */}
`;

const BarsWrapper = styled.div`
  display: flex;
  width: 100%;
  height: 50px;
  border: 1px solid ${(props) => props.theme.colours.whiteOpacity20};
  opacity: 1;
  position: relative;
  padding-bottom: 20px;
`;

const Marker = styled.div`
  display: flex;
  width: ${(props) => props.width};
  border-left: ${(props) =>
    props.borderLeft ? `1px solid ${props.theme.colours.white}` : null};
  border-right: ${(props) =>
    props.borderRight ? `1px solid ${props.theme.colours.white}` : null};
  opacity: 0.6;
  height: 20px;
  margin-top: auto;
`;

const MarkerText = styled.div`
  display: flex;
  margin-top: auto;
  padding-left: 3px;
  margin-bottom: -3px;
`;

const MarkersPanel = styled.div`
  display: flex;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
`;

const HeaderRow = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 5px 0;
  @media (${(props) => props.theme.device.tablet}) {
    flex-direction: row;
  }
`;

const HeaderTeamsSection = styled.div`
  display: flex;
  flex-direction: ${(props) => (props.reverse ? "row-reverse" : "row")};
  padding-top: 5px;
  padding-right: 0;
  flex-grow: 1;
  align-items: center;
  width: 100%;
  flex-wrap: wrap;
  justify-content: space-between;
  @media (${(props) => props.theme.device.tablet}) {
    justify-content: flex-end;
    padding-right: 5px;
    padding-top: 0;
    flex-wrap: nowrap;
  }
`;

const HeaderSection = styled.div`
  ${"" /* border: 1px solid silver; */}
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: flex-start;
`;

const HeaderSectionLabel = styled.div`
  display: flex;
  padding: 0 5px;
  overflow: hidden;
  text-wrap: nowrap;
`;

const HeaderSectionTime = styled.div`
  display: flex;
  border-radius: 3px;
  color: ${(props) => props.textColour};
  background-color: ${(props) => props.colour};
  padding: 1px 3px;
  justify-content: center;
  text-align: center;
  text-wrap: nowrap;
  margin-left: auto;
`;

const Bar = styled.div`
  display: flex;
  width: ${(props) => props.width};
  height: 100%;
  background-color: ${(props) => props.colour};
  margin-top: auto;
  border-top-left-radius: ${(props) =>
    props.addLeftCorner ? "4px 4px" : null};
  border-top-right-radius: ${(props) =>
    props.addRightCorner ? "4px 4px" : null};
  border-bottom-left-radius: ${(props) =>
    props.addLeftCorner ? "4px 4px" : null};
  border-bottom-right-radius: ${(props) =>
    props.addRightCorner ? "4px 4px" : null};
  border-bottom: ${(props) =>
    !props.colour ? `1px solid ${props.theme.colours.whiteOpacity20}` : null};
`;
