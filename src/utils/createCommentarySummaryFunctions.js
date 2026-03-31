import { formatPlayerPitchTime, howLongAgo } from "./formatText";

const getTeamHeadToHeadRecord = ({ matches, team }) => {
  return {
    won: matches.reduce((acc, val) => {
      return val.homeTeamId === team.teamId
        ? val.homeScore > val.awayScore
          ? acc + 1
          : acc
        : val.homeScore < val.awayScore
        ? acc + 1
        : acc;
    }, 0),
    lost: matches.reduce((acc, val) => {
      return val.homeTeamId === team.teamId
        ? val.homeScore < val.awayScore
          ? acc + 1
          : acc
        : val.homeScore > val.awayScore
        ? acc + 1
        : acc;
    }, 0),
    drawn: matches.reduce((acc, val) => {
      return val.homeScore === val.awayScore ? acc + 1 : acc;
    }, 0),
  };
};

const getLastHeadToHeadMatch = ({ matches, teams, match }) => {
  const teamIds = teams.map((t) => t.teamId);
  const headToHeadMatches = matches
    .filter(
      (m) =>
        teamIds.includes(m.homeTeamId) &&
        teamIds.includes(m.awayTeamId) &&
        m.matchId < match.matchId
    )
    .sort((a, b) => (b.matchId > a.matchId ? 1 : -1));

  return headToHeadMatches.length > 0 ? headToHeadMatches[0] : null;
};

const getLastTeamMatch = ({ matches, team, match }) => {
  const teamMatches = matches
    .filter(
      (m) =>
        [m.homeTeamId, m.awayTeamId].includes(team.teamId) &&
        m.matchId < match.matchId
    )
    .sort((a, b) => (b.matchId > a.matchId ? 1 : -1));

  return teamMatches.length > 0 ? teamMatches[0] : null;
};

const addPlayersAnalysisToTeam = ({
  team,
  wkData,
  match,
  teamIds,
  players,
}) => {
  const data = {};
  const teamMatches = wkData.matches.filter((m) =>
    [m.homeTeamId, m.awayTeamId].includes(team.teamId)
  );

  const lastMatchId = teamMatches
    .filter((m) => m.matchId < match.matchId)
    .reduce((acc, val) => {
      return val.matchId > acc ? val.matchId : acc;
    }, 0);

  const lastMatchPlayersObjects = wkData.players
    .filter((p) => p.teamId === team.teamId)
    .filter((p) => p.matchesStats.find((m) => m.matchId === lastMatchId))
    .map((player) => {
      return {
        ...player.matchesStats.find((m) => m.matchId === lastMatchId),
        playerId: player.playerId,
      };
    });

  data.lastMatchStartingPlayerIds = lastMatchPlayersObjects
    .filter((o) => o.started)
    .map((m) => m.playerId);

  data.numberOfStartingPlayersThatStartedLastMatch = players
    .filter((p) => p.position !== "R")
    .filter((p) => data.lastMatchStartingPlayerIds.includes(p.playerId)).length;

  const headToHeadMatches = wkData.matches
    .filter(
      (match) =>
        teamIds.includes(match.homeTeamId) && teamIds.includes(match.awayTeamId)
    )
    .sort((a, b) => (b.matchId > a.matchId ? -1 : 1));

  const lastHeadToHeadMatchId = headToHeadMatches
    .filter((m) => m.matchId < match.matchId)
    .reduce((acc, val) => {
      return val.matchId > acc ? val.matchId : acc;
    }, 0);

  const lastHeadToHeadMatchPlayersObjects = wkData.players
    .filter((p) => p.teamId === team.teamId)
    .filter((p) =>
      p.matchesStats.find((m) => m.matchId === lastHeadToHeadMatchId)
    )
    .sort((a, b) => (b.matchId > a.matchId ? -1 : 1))
    .map((player) => {
      return {
        ...player.matchesStats.find((m) => m.matchId === lastHeadToHeadMatchId),
        playerId: player.playerId,
      };
    });

  data.lastHeadToHeadPlayerIds = lastHeadToHeadMatchPlayersObjects
    .filter((o) => o.timeOnPitch)
    .map((m) => m.playerId);

  data.numberOfStartingPlayersThatPlayedInLastHeadToHeadMatch = players
    .filter((p) => p.teamId === team.teamId)
    .filter((p) => p.position !== "R")
    .filter((p) => data.lastHeadToHeadPlayerIds.includes(p.playerId)).length;

  data.startingPlayersMakingTheirDebut = players
    .filter((p) => p.teamId === team.teamId)
    .filter((p) => p.position !== "R")
    .filter((p) =>
      p.matchesStats
        ? !p.matchesStats.find(
            (m) =>
              m.matchId < match.matchId &&
              (m.started || m.subbedIn) &&
              m.teamId === team.teamId
          )
        : false
    );
  data.startingPlayersMakingTheirDebutPlayerIds =
    data.startingPlayersMakingTheirDebut.map((p) => p.playerId);
  data.numberOfStartingPlayersMakingTheirDebut =
    data.startingPlayersMakingTheirDebut.length;
  return data;
};

const historyFactoids = [
  {
    factoidId: "teamsWorldRankings",
    factoidType: "teamHistory",
    getText: ({ team }) => team.ranking2024,
    label: "2023 world ranking",
    show: ({ team }) => {
      return team.ranking2024;
    },
  },
  {
    factoidId: "lastTeamMatch",
    factoidType: "teamHistory",
    getMatch: ({ team }) => team.data.lastTeamMatch,
    getText: ({ team }) =>
      team.data.lastTeamMatch.homeScore === team.data.lastTeamMatch.awayScore
        ? "drew last match"
        : (team.data.lastTeamMatch.homeTeamId === team.teamId &&
            team.data.lastTeamMatch.homeScore >
              team.data.lastTeamMatch.awayScore) ||
          (team.data.lastTeamMatch.homeTeamId !== team.teamId &&
            team.data.lastTeamMatch.homeScore <
              team.data.lastTeamMatch.awayScore)
        ? "won last match"
        : "lost last match",
    showMatch: true,
    show: ({ team }) => {
      return team.data.lastTeamMatch;
    },
  },
  {
    factoidId: "lastHeadToHeadMatch",
    factoidType: "teamHistory",
    getMatch: ({ team }) => team.data.lastHeadToHeadMatch,
    hideTeam: true,
    showMatch: true,
    getText: ({ team }) =>
      `Last head to head match: ${howLongAgo(
        team.data.lastHeadToHeadMatch.date
      )}`,
    show: ({ team }) => {
      return team.data.lastHeadToHeadMatch;
    },
  },
  {
    factoidId: "teamsHaveNeverPlayedBefore",
    factoidType: "teamHistory",
    getMatch: () => null,
    hideTeam: true,
    showMatch: false,
    label: `The teams have not played each other before`,
    show: ({ team, teams }) => {
      const { won, lost, drawn } = team.data.headToHeadRecord;
      const matches = won + lost + drawn;
      return matches === 0 && team.teamId === teams[0].teamId;
    },
  },
  {
    factoidId: "headToHeadRecord",
    factoidType: "teamHistory",
    getData: ({ team }) => team.data.headToHeadRecord,
    getText: ({ team }) => {
      const { won, lost, drawn } = team.data.headToHeadRecord;
      let text = `Head to head: won ${won} - lost ${lost}${
        drawn > 0 ? ` - drawn ${drawn}` : ``
      }`;

      return text;
    },
    show: ({ team }) => {
      const { won, lost, drawn } = team.data.headToHeadRecord;
      const matches = won + lost + drawn;
      return matches > 0;
    },
  },
  {
    factoidId: "startingPlayersWhoPlayedInLastHeadToHeadMatch",
    getTeam: (team) => team,
    getData: ({ team }) => team.data.playersAnalysis,
    getText: ({ team }) =>
      `${team.data.playersAnalysis?.numberOfStartingPlayersThatPlayedInLastHeadToHeadMatch} starting players started last head to head`,
    show: ({ team }) => {
      return (
        team.data.playersAnalysis
          ?.numberOfStartingPlayersThatPlayedInLastHeadToHeadMatch > 0
      );
    },
  },

  {
    factoidId: "startingPlayersWhoStartedLastMatch",
    getTeam: (team) => team,
    getText: ({ team }) =>
      `${team.data.playersAnalysis?.numberOfStartingPlayersThatStartedLastMatch} starting players started last match`,
    show: ({ team }) => {
      return (
        team.data.playersAnalysis?.numberOfStartingPlayersThatStartedLastMatch >
        0
      );
    },
  },
];

export const getIntroductionFactoids = ({ wkData, match, players, teams }) => {
  const { matches } = wkData;
  const teamIds = teams.map((t) => t.teamId);
  teams.map((team, index) => {
    const data = {};
    const headToHeadMatches = matches.filter(
      (match) =>
        teamIds.includes(match.homeTeamId) && teamIds.includes(match.awayTeamId)
    );
    data.headToHeadRecord = getTeamHeadToHeadRecord({
      matches: headToHeadMatches,
      team,
    });

    if (index === 0) {
      data.lastHeadToHeadMatch = getLastHeadToHeadMatch({
        matches,
        teams,
        match,
      });
    }
    data.lastTeamMatch = getLastTeamMatch({ matches, team, match });

    data.playersAnalysis = addPlayersAnalysisToTeam({
      team,
      wkData,
      match,
      teamIds,
      players,
    });
    team.data = data;
    return team;
  });

  const factoids = [];

  historyFactoids.forEach((f) => {
    teams.forEach((team) => {
      if (f.show({ wkData, match, teamIds, players, teams, matches, team })) {
        factoids.push({
          ...f,

          text: f.getText
            ? f.getText({
                wkData,
                match,
                teamIds,
                players,
                teams,
                matches,
                team,
              })
            : "",
          team: f.hideTeam ? null : team,
          match: f.getMatch
            ? f.getMatch({
                wkData,
                match,
                teamIds,
                players,
                teams,
                matches,
                team,
              })
            : null,
        });
      }
    });
  });
  return factoids;
};

const getTimeTeamHasLed = ({ actions, team, match }) => {
  const teamHomeVsAway = team.teamId === match.homeTeamId ? "home" : "away";

  return actions

    .filter(
      (a) =>
        (teamHomeVsAway === "home" && a.homeScore > a.awayScore) ||
        (teamHomeVsAway === "away" && a.awayScore > a.homeScore)
    )
    .reduce((acc, val) => acc + val.addToMatchTime, 0);
};

const getTimeRecentLead = ({ actions, team, match }) => {
  const teamHomeVsAway = team.teamId === match.homeTeamId ? "home" : "away";
  const lastActionWhenScoreWasLevel = actions.findLast(
    (a) => a.homeScore === a.awayScore
  );
  return actions
    .filter((a) =>
      a.wkActionIndex >= lastActionWhenScoreWasLevel
        ? lastActionWhenScoreWasLevel.wkActionIndex
        : 0
    )
    .filter(
      (a) =>
        (teamHomeVsAway === "home" && a.homeScore > a.awayScore) ||
        (teamHomeVsAway === "away" && a.awayScore > a.homeScore)
    )
    .reduce((acc, val) => acc + val.addToMatchTime, 0);
};

const getBiggestLeadAction = ({ actions, team }) => {
  const biggestLead = actions.reduce(
    (acc, val) =>
      Math.abs(val.homeScore - val.awayScore) > acc
        ? Math.abs(val.homeScore - val.awayScore)
        : acc,
    0
  );
  const biggestLeadAction = actions.findLast(
    (a) =>
      Math.abs(a.homeScore - a.awayScore) === biggestLead && a.type === "score"
  );
  return biggestLeadAction.teamId === team.teamId ? biggestLeadAction : null;
};

const summaryFactoids = [
  {
    factoidId: "timeRecentLead",
    getTeam: ({ team }) => team,
    factoidType: "match",
    getText: ({ team }) => {
      let text = `${formatPlayerPitchTime(
        team.data.timeRecentLead
      )} time most recent lead`;
      return text;
    },
    show: ({ action, team }) => {
      return action && team.data.timeRecentLead > 0;
    },
  },
  {
    factoidId: "biggestLeadOfMatch",
    getTeam: ({ team }) => team,
    factoidType: "match",
    getText: ({ team }) => {
      const action = team.data.biggestLeadAction;
      const { homeScore, awayScore } = action;
      const biggestLead = Math.abs(homeScore - awayScore);
      let text = `Biggest lead: ${biggestLead} at ${homeScore}-${awayScore}`;
      return text;
    },
    show: ({ team }) => {
      return team.data.biggestLeadAction;
    },
  },
];

export const getSummaryFactoids = ({ match, players, teams, actions }) => {
  const teamIds = teams.map((t) => t.teamId);
  teams.map((team, index) => {
    const data = { index };
    data.timeTeamHasLed = getTimeTeamHasLed({ actions, team, match });
    data.timeRecentLead = getTimeRecentLead({ actions, team, match });
    data.biggestLeadAction = getBiggestLeadAction({ actions, team });
    team.data = data;
    return team;
  });

  const factoids = [];

  const action = actions.length ? actions[actions.length - 1] : null;
  summaryFactoids.forEach((f) => {
    teams.forEach((team) => {
      if (f.show({ match, teamIds, players, teams, team, action })) {
        factoids.push({
          ...f,

          text: f.getText
            ? f.getText({
                match,
                teamIds,
                players,
                teams,
                team,
                action,
              })
            : "",
          team: f.hideTeam ? null : team,
        });
      }
    });
  });
  return factoids;
};
