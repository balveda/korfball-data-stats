import { nanoid } from "nanoid";
import {
  baseTeams,
  teamConfigs,
  liveCaptureConfigs,
} from "../data/liveCaptureConfig";

import { getDummyLiveCaptureMatchData } from "../api/apiFunctions";

// const profiles = [
//   "track my team's shots",
//   "track on pitch time and manage subs",
//   "the full irish",
//   "quick start - build as i go",
//   "both teams shots stuff",
//   "track players on pitch and goals",
//   "provide commentary data",
//   "consume commentary data",
//   "get korfbal league news and fun",
// ];

export const isConfigEnabledAndActive = ({
  configs,
  teamRole,
  teamId,
  configId,
}) => {
  const configsWithConfigId = configs.filter((c) => c.configId === configId);
  if (
    configsWithConfigId.length === 1 &&
    configsWithConfigId[0].wizzardCommand === "whistle"
  )
    return configsWithConfigId[0].active;
  if (configsWithConfigId.length === 1) return configsWithConfigId[0].active;

  if (configsWithConfigId.length === 2) {
    if (teamRole) {
      return configsWithConfigId.reduce((acc, val) => {
        return !acc && val.teamRole === teamRole
          ? val.active && !val.isDisabled
          : acc;
      }, false);
    }
    if (teamId) {
      return configsWithConfigId.reduce((acc, val) => {
        return !acc && val.teamId === teamId
          ? val.active && !val.isDisabled
          : acc;
      }, false);
    }
  }
  return false;
};

export const createLiveMatch = async () => {
  const matchId = nanoid();
  const { homeBasePlayers, awayBasePlayers, dummyTeams } =
    await getDummyLiveCaptureMatchData();
  const teams = baseTeams.map((team, index) => {
    team.teamId = nanoid();
    team.teamRole = index === 0 ? "homeTeam" : "awayTeam";
    team.matchId = matchId;
    Object.assign(team, dummyTeams[index]);
    return team;
  });
  const configArray = [
    ...liveCaptureConfigs,
    ...teamConfigs.map((config) => {
      return { ...config, teamRole: "homeTeam", teamId: teams[0].teamId };
    }),
    ...teamConfigs.map((config) => {
      return { ...config, teamRole: "awayTeam", teamId: teams[1].teamId };
    }),
  ];

  return {
    matchId,
    configArray,
    configObjects: createConfigObjects({
      match: {
        homeTeamId: teams[0].teamId,
        awayTeamId: teams[1].teamId,
      },
      configArray,
    }),
    homeTeamId: teams[0].teamId,
    awayTeamId: teams[1].teamId,
    homeTeamName: teams[0].teamName,
    awayTeamName: teams[1].teamName,
    matchPeriods: 4,
    matchDuration: 2400,
    realMatchTime: true,
    teams: [...teams],
    defaultColours: {
      colour: "black",
      textColour: "white",
    },
    players: [
      ...homeBasePlayers.map((player) => {
        (player.startingPosition = `home${player.position}`),
          (player.divisionLabel = `home${player.position}`),
          (player.teamId = teams[0].teamId);
        player.matchId = matchId;
        return player;
      }),
      ...awayBasePlayers.map((player) => {
        (player.startingPosition = `away${player.position}`),
          (player.divisionLabel = `away${player.position}`),
          (player.teamId = teams[1].teamId);
        player.matchId = matchId;
        return player;
      }),
    ],
    actions: [],
  };
};

const convertConfigArrayToObject = ({ teamConfigArray }) => {
  return teamConfigArray.reduce((acc, val) => {
    return { ...acc, [val.configId]: val.active };
  }, {});
};

export const createConfigObjects = ({ configArray, match }) => {
  const configObjects = {
    homeTeamConfig: {
      ...convertConfigArrayToObject({
        teamConfigArray: configArray.filter((c) => c.teamRole === "homeTeam"),
      }),
      teamId: match.homeTeamId,
    },
    awayTeamConfig: {
      ...convertConfigArrayToObject({
        teamConfigArray: configArray.filter((c) => c.teamRole === "awayTeam"),
      }),
      teamId: match.awayTeamId,
    },
    matchConfig: convertConfigArrayToObject({
      teamConfigArray: configArray.filter((c) => !c.teamRole),
    }),
  };
  configObjects[match.homeTeamId] = configObjects.homeTeamConfig;
  configObjects[match.awayTeamId] = configObjects.awayTeamConfig;
  const captureOnlyOneTeam =
    configArray.filter(
      (c) =>
        (c.configId === "homeTeamEnabled" && c.active) ||
        (c.configId === "awayTeamEnabled" && c.active)
    ).length === 1;
  const captureSoloTeamId = captureOnlyOneTeam
    ? configArray.reduce(
        (acc, val) => (val.configId === "homeTeamEnabled" ? val.active : acc),
        false
      )
      ? match.homeTeamId
      : match.awayTeamId
    : null;
  const actionOverides = {};
  if (captureSoloTeamId) {
    actionOverides.possessionTeamId = captureSoloTeamId;
    actionOverides.attackTeamId = captureSoloTeamId;
    actionOverides.defenceTeamId =
      captureSoloTeamId === match.homeTeamId
        ? match.awayTeamId
        : match.homeTeamId;
    actionOverides.substitutionTeamId = captureSoloTeamId;
    actionOverides.whistlePossessionTeamId = captureSoloTeamId;
    actionOverides.attackTeam =
      captureSoloTeamId === match.homeTeamId ? "home" : "away";
    actionOverides.defenceTeam =
      captureSoloTeamId === match.awayTeamId ? "home" : "away";
  }
  configObjects.matchConfig.actionOverides = actionOverides;
  configObjects.matchConfig.captureSoloTeamId = captureSoloTeamId;
  return configObjects;
};
