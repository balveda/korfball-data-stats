import React, { useEffect, useState } from "react";
import styled, { keyframes } from "styled-components";
import { useAuth0 } from "@auth0/auth0-react";
import { Audio } from "react-loader-spinner";
import { useParams, Link } from "react-router-dom";

import SEO from "../components/common/HelmetSEO";
import { Edit as EditIcon } from "@styled-icons/material/Edit";
import { Close as CloseIcon } from "@styled-icons/material/Close";
import { Autorenew as LoadingIcon } from "@styled-icons/material/Autorenew";

import AdminCompetitionDetails from "components/AdminCompetitionDetails";
import AdminMessagesPanel from "components/AdminMessagesPanel";
import IconWrapper from "../components/common/IconWrapper";
import SpriteIcon from "../components/common/SpriteIcon";
import CustomIcon from "components/common/CustomIcon";

import { useAsync } from "../hooks/useAsync";

import useCompetitionAdmin from "hooks/useCompetitionAdmin";

import {
  saveCompetition,
  importWkApiMatch,
  updateCompetitionSummary,
} from "../api/apiFunctions";

import { compareDates, getMatchStatus } from "utils/commentaryHelperFunctions";
import { formatDateDDMM } from "../utils/formatText";

import {
  fetchCompetitionDataAndProcess,
  adminCommands,
} from "utils/adminHelperFunctions";
import { SET_MATCHIDS_TO_UPDATE } from "hooks/useCompetitionAdminTypes";

const API_DELAY = 4000;
const AdminCompetition = () => {
  const { competitionId: rawCompetitionId } = useParams();
  const competitionId = parseInt(rawCompetitionId);
  const { user, getAccessTokenSilently } = useAuth0();
  const [dbUser, setDbUser] = useState();
  const [errorMessage, setErrorMessage] = useState();
  const { competitionAdmin, dispatchCompetitionAdmin, messages, updateStatus } =
    useCompetitionAdmin();

  const {
    run: runSaveCompetition,
    isLoading: isLoadingSaveCompetition,
    isSuccess: isSuccessSaveCompetition,
  } = useAsync();
  const { run: runGetInitialData } = useAsync();
  const [competition, setCompetition] = useState();
  const [editDetails, setEditDetails] = useState(false);
  const [showMatchDate, setShowMatchDate] = useState();

  const [matchesToUpdate, setMatchesToUpdate] = useState([]);
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState();

  const handleSaveCompetition = async (updatedCompetition) => {
    const token = await getAccessTokenSilently();
    const result = await runSaveCompetition(
      saveCompetition({
        competition: updatedCompetition,
        token,
      })
    );
    if (result.error) {
      setErrorMessage(result.error);
    } else {
      setErrorMessage("");
      setCompetition(result);
    }
  };

  const isUpdating = updateStatus === "updating";
  const isSuccessUpdating = updateStatus === "success";

  useEffect(() => {
    if (matchesToUpdate.length) {
      setTimeout(() => {
        importWkApiMatch({
          matchId: matchesToUpdate[0].match_id,
          competitionId,
          seniorInternationalMatch: competition?.seniorInternationalCompetition,
        }).then((response) => {
          if (response.match) {
            const match = response.match;
            match.matchStatus = getMatchStatus({ match });
            match.matchDateShort = formatDateDDMM(match.date);
            setMatches((prevMatches) =>
              [
                ...prevMatches.filter((m) => m.matchId !== match.matchId),
                match,
              ].sort(compareDates)
            );
            if (response.teams) {
              const newTeamIds = response.teams.map((t) => t.teamId);
              setTeams((previousTeams) => [
                ...previousTeams.filter((t) => !newTeamIds.includes(t.teamId)),
                ...response.teams,
              ]);
            }
            const newMatchesToUpdate = matchesToUpdate.filter(
              (m) => m.match_id !== match.matchId
            );
            // debugger; // eslint-disable-line no-debugger
            setMatchesToUpdate(newMatchesToUpdate);
            if (newMatchesToUpdate.length === 0) {
              updateCompetitionSummary({ competitionId });
            }
          } else {
            console.error("invalid response", response);
          }
        });
      }, API_DELAY);
    }
  }, [
    competition?.seniorInternationalCompetition,
    competitionId,
    matchesToUpdate,
  ]);

  useEffect(() => {
    const updateMatchIds = competitionAdmin.updatedMatches.map(
      (m) => m.matchId
    );
    setMatches((previousMatches) =>
      [
        ...previousMatches.filter((m) => !updateMatchIds.includes(m.matchId)),
        competitionAdmin.updatedMatches.map((m) => {
          m.matchDateShort = formatDateDDMM(m.date);
          return m;
        }),
      ].sort(compareDates)
    );
  }, [competitionAdmin.updatedMatches]);

  const handleClickCommand = async (commandId) => {
    switch (commandId) {
      case "updateUnfinished": {
        dispatchCompetitionAdmin({
          type: SET_MATCHIDS_TO_UPDATE,
          payload: {
            forceUpdateMatchIds: matches
              .filter((m) => !m.endMatchProcessedWkData)
              .map((m) => m.matchId),
          },
        });

        break;
      }
      case "forceUpdateAll": {
        dispatchCompetitionAdmin({
          type: SET_MATCHIDS_TO_UPDATE,
          payload: {
            forceUpdateMatchIds: matches.map((m) => m.matchId),
          },
        });
        break;
      }
      case "cancelForceUpdate": {
        // setIsRunningForceUpdate(false);
        // setIsSuccessForceUpdate(true);
        break;
      }
      default:
    }
  };

  const handleUdateMatchClick = async (match) => {
    dispatchCompetitionAdmin({
      type: SET_MATCHIDS_TO_UPDATE,
      payload: {
        forceUpdateMatchIds: [match.matchId],
      },
    });
  };

  useEffect(() => {
    fetchCompetitionDataAndProcess({
      getAccessTokenSilently,
      setCompetition,
      runGetInitialData,
      setDbUser,
      setShowMatchDate,
      competitionId,
      setMatches,
      setTeams,
      setErrorMessage,
      dispatchCompetitionAdmin,
    });
  }, [
    competitionId,
    getAccessTokenSilently,
    runGetInitialData,
    dispatchCompetitionAdmin,
  ]);

  const updatedMessage = isLoadingSaveCompetition
    ? "saving..."
    : isSuccessSaveCompetition
    ? errorMessage
      ? errorMessage
      : "Saved"
    : "";

  const matchDates = matches.reduce(
    (acc, val) =>
      acc.includes(val.matchDateShort) ? acc : [...acc, val.matchDateShort],
    []
  );

  if (!user || !dbUser || !competition) {
    return (
      <Container>
        <CentreWrapper>
          <Audio
            height="100"
            width="100"
            color="#4fa94d"
            ariaLabel="audio-loading"
            wrapperStyle={{}}
            wrapperClass="wrapper-class"
            visible={true}
          />
        </CentreWrapper>
      </Container>
    );
  }

  if (user && dbUser && dbUser.role !== "admin") {
    return (
      <Container>
        <span>Only admin can access this page</span>
      </Container>
    );
  }

  return (
    <Container>
      {competition && <SEO title={`Admin - ${competition.competitionName}`} />}
      {errorMessage && <ErrorMessage>{errorMessage}</ErrorMessage>}
      <CompetitionRow
        colour={competition.colour}
        textColour={competition.textColour}
      >
        <SpriteIcon item={competition} height={20} />
        <CompetitionTitleLink
          to={`/admin-competition/${competition.competitionId}`}
        >
          {competition.competitionTitle
            ? competition.competitionTitle
            : competition.title}
        </CompetitionTitleLink>
        <IconWrapper
          size={32}
          clickable={true}
          onClick={() => setEditDetails(!editDetails)}
        >
          {editDetails ? <CloseIcon /> : <EditIcon />}
        </IconWrapper>
      </CompetitionRow>
      {competition && editDetails && (
        <AdminCompetitionDetails
          competition={competition}
          handleSaveCompetition={handleSaveCompetition}
          isLoadingSaveCompetition={isLoadingSaveCompetition}
          updatedMessage={updatedMessage}
        />
      )}
      <CommandsRow>
        <UpdateStatusText>{`Updated status: ${updateStatus}`}</UpdateStatusText>
        {adminCommands
          .filter((c) =>
            c.getShow({
              isUpdating,
            })
          )
          .map((command) => {
            const {
              commandId,
              text,
              iconType,
              getIsInProgress,
              getStatusFill,
            } = command;
            const statusFill = getStatusFill({
              isUpdating,
              isSuccessUpdating,
            });
            const inProgress = getIsInProgress({
              isUpdating,
            });
            return (
              <MetaButton
                key={commandId}
                onClick={() => handleClickCommand(commandId)}
                inProgress={inProgress}
              >
                {inProgress ? (
                  <SpinningIcon size={22}>
                    <LoadingIcon />
                  </SpinningIcon>
                ) : (
                  <CustomIcon
                    iconType={iconType}
                    size={26}
                    color={statusFill}
                  />
                )}
                <ButtonText>{text}</ButtonText>
              </MetaButton>
            );
          })}
        {matchesToUpdate.length > 0 && (
          <ButtonText>{`Updating ${matchesToUpdate.length}`}</ButtonText>
        )}
      </CommandsRow>
      <MatchRow>
        {showMatchDate &&
          matchDates.map((matchDate) => {
            const matchDateMatches = matches.filter(
              (match) => match.matchDateShort === matchDate
            );
            let statusColour = "#D3D3D3";
            if (
              matchDateMatches.find((m) => m.matchStatues === "needsUpdating")
            ) {
              statusColour = "red";
            }
            if (
              matchDateMatches.filter((m) => m.matchStatus === "complete")
                .length === matchDateMatches.length
            ) {
              statusColour = "green";
            }

            return (
              <MetaButton
                onClick={() => setShowMatchDate(matchDate)}
                key={matchDate}
                selected={matchDate === showMatchDate}
              >
                <ButtonText>{`${matchDate}`}</ButtonText>
                <DayCompleteToken
                  selected={matchDate === showMatchDate}
                  statusColour={statusColour}
                />
              </MetaButton>
            );
          })}
      </MatchRow>
      {showMatchDate && (
        <DayWrapper>
          {matches
            .filter((match) => match.matchDateShort === showMatchDate)
            .sort(compareDates)
            .map((match, index) => {
              const homeTeam = teams.find((t) => t.teamId === match.homeTeamId);
              const awayTeam = teams.find((t) => t.teamId === match.awayTeamId);
              return (
                <MatchSection key={match.matchId} active={true}>
                  <MatchRow height={35} accent={index % 2 === 0}>
                    <LeftSide>
                      <SpriteIcon item={homeTeam} height={16} />
                      <TeamName left>{homeTeam.teamName}</TeamName>
                    </LeftSide>
                    <MiddleDiv>
                      {match.finished === 1 && (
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
                    <StatusesWrapper>
                      {match.start === 1 && (
                        <>
                          <StatusWrapper>
                            <CustomIcon
                              size={22}
                              iconType={"playersIcon"}
                              fill={
                                match.numberOfPlayers > 15 ? "green" : "red"
                              }
                            />
                            <StatusStat>{match.numberOfPlayers}</StatusStat>
                          </StatusWrapper>
                          <StatusWrapper>
                            <CustomIcon
                              size={22}
                              iconType={"actionsIcon"}
                              fill={match.numberOfActions > 0 ? "green" : "red"}
                            />
                            <StatusStat>{match.numberOfActions}</StatusStat>
                          </StatusWrapper>
                          <StatusWrapper>
                            <StatusText>Finished</StatusText>
                            <CustomIcon
                              size={26}
                              iconType={match.finished ? "goodIcon" : "badIcon"}
                              fill={match.finished ? "green" : "#D3D3D3"}
                            />
                          </StatusWrapper>
                          {match.finished === 1 && (
                            <>
                              <StatusWrapper>
                                <StatusText>Proccessed</StatusText>
                                <CustomIcon
                                  size={22}
                                  iconType={
                                    match.endMatchProcessedWkData
                                      ? "goodIcon"
                                      : "badIcon"
                                  }
                                  fill={
                                    match.endMatchProcessedWkData
                                      ? "green"
                                      : "red"
                                  }
                                />
                              </StatusWrapper>
                            </>
                          )}
                        </>
                      )}
                    </StatusesWrapper>
                    <IconClickWrapper
                      size={22}
                      clickable
                      onClick={() => handleUdateMatchClick(match)}
                    >
                      <CustomIcon iconType="refreshIcon" size={22} />
                    </IconClickWrapper>
                    {competition.leagueId === "wk" && (
                      <MetaButtonLink to={`/commentary-match/${match.matchId}`}>
                        <CustomIcon iconType="micIcon" size={22} />
                      </MetaButtonLink>
                    )}
                  </MatchRow>
                </MatchSection>
              );
            })}
        </DayWrapper>
      )}
      {messages.length > 0 && <AdminMessagesPanel messages={messages} />}
    </Container>
  );
};

export default AdminCompetition;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  height: 100%;
  padding: 60px 5px 5px 5px;
  min-height: calc(100vh - 100px);
  width: calc(100% - 50px);
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  font-size: ${(props) => props.theme.commentary.fontSizes.text7}px;
`;

const CompetitionRow = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
  background-color: ${(props) => props.colour};
  color: ${(props) => props.textColour};
  align-items: center;
  height: 40px;
  padding: 0 5px;
  margin: 5px 0;
`;

const CommandsRow = styled.div`
  display: flex;
  padding: 5px;
  align-items: center;
  justify-content: flex-end;
`;

const StatusesWrapper = styled.div`
  display: flex;
`;

const DayWrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 5px;
`;

const CompetitionTitleLink = styled(Link)`
  display: flex;
  color: white;
  font-size: ${(props) => props.theme.commentary.fontSizes.text6}px;
  text-decoration: none;
  white-space: nowrap;
  &:hover,
  &:active {
    text-decoration: underline;
    outline: none;
  }
  margin-left: 5px;
  margin-right: auto;
`;

const CentreWrapper = styled.div`
  display: flex;
  height: 200px;
  width: 200px;
  justify-content: center;
  margin: auto;
`;

const IconClickWrapper = styled.div`
  display: flex;
  cursor: ${(props) => (props.clickable ? "pointer" : "default")};
  opacity: 0.8;
  &:hover {
    opacity: 1;
  }
`;

const MetaButton = styled.div`
  display: flex;
  position: relative;
  flex-direction: row;
  align-items: center;
  text-decoration: none;
  opacity: 0.8;
  border: ${(props) =>
    props.selected
      ? `2px solid ${props.theme.commentary.colours.buttonBorderActive}`
      : "2px solid transparent"};
  &:hover {
    opacity: 1;
    border: ${(props) =>
      `2px solid ${props.theme.commentary.colours.buttonBorderActive}`};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  width: ${(props) => (props.width ? props.width : null)}px;
  cursor: pointer;
  border-radius: 5px;
  margin: 5px 5px 0 15px;
  height: 32px;
  padding-right: ${(props) => (props.noRightPadding ? 0 : "5px")};
  color: ${(props) => props.theme.commentary.colours.buttonTextColour};
  background-color: ${(props) =>
    props.theme.commentary.colours.buttonBackground};
`;

const ButtonText = styled.div`
  display: flex;
  flex-direction: row;
  padding: 5px;
  margin-right: 5px;
  margin-left: 5px;
  margin-top: 2px;
`;

const MatchSection = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-size: ${(props) => props.theme.commentary.fontSizes.text9}px;
`;

const MatchRow = styled.div`
  display: flex;
  width: 100%;
  padding: 5px 15px;
  align-items: center;
  flex-wrap: wrap;
  background-color: ${(props) =>
    props.accent
      ? props.theme.colours.rowBackgroundAccent
      : props.theme.colours.rowBackground};
`;

const LeftSide = styled.div`
  display: flex;
  width: 200px;
  align-items: center;
`;

const RightSide = styled.div`
  display: flex;
  width: 200px;
  align-items: center;
  margin-right: 5px;
`;

const StatusWrapper = styled.div`
  display: flex;
  align-items: center;
  padding: 0 5px;
  opacity: 0.6;
  font-size: ${(props) => props.theme.commentary.fontSizes.text9}px;
`;

const StatusText = styled.div`
  display: flex;
  text-transform: uppercase;
`;

const UpdateStatusText = styled.div`
  display: flex;
  text-transform: uppercase;
  margin-right: auto;
  font-size: ${(props) => props.theme.commentary.fontSizes.text9}px;
`;

const StatusStat = styled.div`
  display: flex;
  width: 30px;
  text-align: right;
  padding-left: 5px;
`;

const TeamName = styled.div`
  display: flex;
  width: 100%;
  justify-content: ${(props) => (props.left ? "flex-start" : "flex-end")};
  text-align: ${(props) => (props.left ? "left" : "right")};
  margin-left: ${(props) => (props.left ? "5px" : "auto")};
  margin-right: ${(props) => (!props.left ? "5px" : "auto")};
  padding: 5px;
`;

const MiddleDiv = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100px;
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

const DayCompleteToken = styled.div`
  display: flex;
  position: absolute;
  top: -5px;
  right: -5px;
  height: 12px;
  width: 12px;
  border-radius: 50%;
  background-color: ${(props) => props.statusColour};
  opacity: ${(props) => (props.selected ? 1 : 0.6)};
  ${MetaButton}:hover & {
    opacity: 1;
  }
`;

const MetaButtonLink = styled(Link)`
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 2px;
  border: 1px solid transparent;
  text-decoration: none;
  &:hover {
    border: 1px solid ${(props) => props.theme.colours.whiteOpacity80};
  }
  &:active {
    opacity: 1;
    transform: translateY(2px);
  }
  color: ${(props) => props.theme.colours.mainColour};
  background-color: ${(props) => props.theme.colours.buttonBackground};
  cursor: pointer;
  border-radius: 4px;
  margin: 5px;
`;

const spin = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;

const SpinningIcon = styled(IconWrapper)`
  animation: 2s linear ${spin} infinite;
`;

const ErrorMessage = styled.div`
  display: flex;
  padding: 5px;
  justify-content: center;
  opacity: 0.7;
  color: red;
`;
