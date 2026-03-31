import { compareDates, getMatchStatus } from "./commentaryHelperFunctions";
import { formatDateDDMM } from "./formatText";

import { client } from "../api/api-client";

import { SET_COMPETITION_AND_COMPARE } from "../hooks/useCompetitionAdminTypes";

export const adminCommands = [
  {
    commandId: "updateUnfinished",
    text: "Update incompleteMatches",
    iconType: "importIcon",
    getIsInProgress: (props) => {
      return props?.isUpdating;
    },
    getShow: (props) => {
      return props && !props.isUpdating;
    },
    getStatusFill: (props) => {
      return props?.isUpdating ? "green" : "#D3D3D3";
    },
  },
  {
    commandId: "forceUpdateAll",
    text: "Force update all",
    iconType: "refreshIcon",
    getIsInProgress: (props) => {
      return props?.isUpdating;
    },
    getShow: (props) => {
      return props && !props.isUpdating;
    },
    getStatusFill: (props) => {
      return props?.isUpdating ? "green" : "#D3D3D3";
    },
  },
  {
    commandId: "cancelForceUpdate",
    text: "Cancel update all",
    iconType: "cancelIcon",
    getIsInProgress: () => {
      return false;
    },
    getShow: (props) => {
      return props && props.isUpdating;
    },
    getStatusFill: () => {
      return "#D3D3D3";
    },
  },
];

export const fetchCompetitionDataAndProcess = async ({
  getAccessTokenSilently,
  runGetInitialData,
  setCompetition,
  setDbUser,
  competitionId,
  setMatches,
  setTeams,
  setShowMatchDate,
  setErrorMessage,
  dispatchCompetitionAdmin,
}) => {
  const token = await getAccessTokenSilently();
  runGetInitialData(
    client(`/api/dashboard/get-admin-competition/${competitionId}`, {}, token)
  ).then((response) => {
    const { competition, dbUser, teams, error } = response;
    if (error) {
      setErrorMessage(error);
      return;
    }
    const matches = response.matches.sort(compareDates).map((match) => {
      match.matchStatus = getMatchStatus({ match });
      match.matchDateShort = formatDateDDMM(match.date);
      return match;
    });
    setMatches(matches);
    setTeams(teams);
    setCompetition(competition);
    setDbUser(dbUser);
    if (matches.length) {
      setShowMatchDate(matches[0].matchDateShort);
    }
    if (response.competition.leagueId === "wk") {
      dispatchCompetitionAdmin({
        type: SET_COMPETITION_AND_COMPARE,
        payload: { competition, matches },
      });
    }
  });
};

export const fetchApiCompetitionMatches = async ({
  getAccessTokenSilently,
  competitionId,
  runGetCompetitionMatches,
}) => {
  try {
    const token = await getAccessTokenSilently();
    const matches = await runGetCompetitionMatches(
      client(
        `/api/import-wk-api-data/get-competition-matches-from-api/${competitionId}`,
        {},
        token
      )
    );
    return matches.filter((m) => m.game_name !== "test jury");
  } catch (error) {
    console.error(error);
  }
};
