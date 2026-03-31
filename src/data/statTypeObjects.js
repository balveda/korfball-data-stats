import {
  convertToMinutes,
  convertToSeconds,
  formatPlayerPitchTime,
} from "../utils/formatText";

export const wkPlayerBasicStatTypeObjects = [
  {
    statType: "matches",
    statLabel: "M",
    valueField: "numberOfMatches",
    width: 80,
    format: (d) => d,
  },
  {
    statType: "goals",
    statLabel: "G",
    valueField: "goals",
    width: 80,
    format: (d) => d,
  },
  {
    statType: "timeOnPitch",
    statLabel: "HH:MM:SS",
    valueField: "timeOnPitch",
    width: 120,
    format: (d) => formatPlayerPitchTime(d),
  },
];

export const playerBasicStatTypeObjects = [
  {
    statType: "matches",
    statLabel: "M",
    valueField: "numberOfMatches",
    format: (d) => d,
  },
  {
    statType: "shots",
    statLabel: "S",
    shortLabel: "s",
    valueField: "totalShots",
    format: (d) => d,
  },
  {
    statType: "shotGoalRatio",
    statLabel: "S%",
    valueField: "shotPercentage",
    format: (d) => `${parseInt(d * 100, 10)}%`,
  },
  {
    statType: "goals",
    statLabel: "G",
    valueField: "totalGoals",
    format: (d) => d,
  },
  {
    statType: "collections",
    statLabel: "C",
    valueField: "totalRetentions",
    format: (d) => d,
    showFullStats: true,
  },
  {
    statType: "assists",
    statLabel: "A",
    valueField: "totalAssists",
    format: (d) => d,
    showFullStats: true,
  },
];

export const teamBasicStatTypeObjects = [
  {
    statType: "matches",
    statLabel: "M",
    valueField: "matches",
    format: (d) => d,
  },
  {
    statType: "attacks",
    statLabel: "A",
    valueField: "attacks",
    format: (d) => d,
  },
  {
    statType: "attackSuccess",
    statLabel: "A%",
    valueField: "attackSuccess",
    format: (d) => `${parseInt(d * 100, 10)}%`,
  },
  {
    statType: "shot",
    statLabel: "S",
    valueField: "shots",
    format: (d) => d,
  },
  {
    statType: "goals",
    statLabel: "G",
    valueField: "goals",
    format: (d) => d,
  },
  {
    statType: "shotPercentage",
    statLabel: "S%",
    valueField: "shotPercentage",
    format: (d) => `${parseInt(d * 100, 10)}%`,
  },
];

export const wkTeamsStatTypeObjects = [
  {
    statType: "matches",
    statLabel: "M",
    valueField: "matches",
    format: (d) => d,
  },
  {
    statType: "goals",
    statLabel: "G+",
    valueField: "goals",
    format: (d) => d,
    hideWhenSmall: true,
  },
  {
    statType: "goalsAgainst",
    statLabel: "G-",
    valueField: "goalsAgainst",
    format: (d) => d,
    hideWhenSmall: true,
  },
  {
    statType: "won",
    statLabel: "W",
    valueField: "won",
    format: (d) => d,
  },
  {
    statType: "lost",
    statLabel: "L",
    valueField: "lost",
    format: (d) => d,
  },
  {
    statType: "drawn",
    statLabel: "D",
    valueField: "drawn",
    format: (d) => d,
    hideWhenSmall: true,
  },
  {
    statType: "winRatio",
    statLabel: "W%",
    valueField: "winRatio",
    hideWhenSmall: true,
    format: (d) => `${parseInt(d * 100, 10)}%`,
  },
];
export const playerStatTypeObjects = [
  {
    statType: "goals",
    statLabel: "goals",
    shortLabel: "g",
    tableLabel: "goals",
    displayInTable: true,
    playlistable: true,
    valueField: "shootingPlayerId",
    format: (d) => d,
  },
  {
    statType: "shots",
    statLabel: "shots",
    shortLabel: "s",
    tableLabel: "shots",
    displayInTable: true,
    playlistable: true,
    valueField: "shootingPlayerId",
    format: (d) => d,
  },
  {
    statType: "shotGoalRatio",
    statLabel: "shot %",
    shortLabel: "s %",
    tableLabel: "shot %",
    displayInTable: true,
    playlistable: false,
    format: (d) => `${parseInt(d * 100, 10)}%`,
  },
  {
    statType: "assists",
    statLabel: "goal assists",
    shortLabel: "a",
    tableLabel: "ass",
    displayInTable: true,
    playlistable: true,
    valueField: "assistPlayerId",
    format: (d) => d,
  },
  {
    statType: "collections",
    statLabel: "collections - retentions after shot",
    shortLabel: "c",
    tableLabel: "col",
    displayInTable: true,
    playlistable: true,
    valueField: "collectPlayerId",
    format: (d) => d,
  },
  {
    statType: "ratioOfMissedShotsRetained",
    statLabel: "retained",
    shortLabel: "shots",
    displayInTable: false,
    playlistable: false,
    format: (d) => `${parseInt(d * 100, 10)}%`,
  },
  // {
  //   statType: "totalSeconds",
  //   statLabel: "time on pitch",
  //   shortLabel: "time",
  //   displayInTable: false,
  //   playlistable: false,
  //   format: (d) => convertToMinutes(d),
  // },
  // {
  //   statType: "percentageOfMatchPlayed",
  //   statLabel: "% of match played",
  //   shortLabel: "% played",
  //   displayInTable: false,
  //   format: (d) => `${parseInt(d * 100, 10)}%`,
  // },
];

export const genderedTeamStatTypeObjects = [
  {
    statType: "goals",
    statLabel: "goals",
    statCategory: "shots",
    statsObjectType: "shooterMF",
    format: (d) => d,
    yAxisValueType: "integer",
    linkToPlaylist: true,
    link: {
      getPlaylistLink: function ({ match, team }) {
        const homeVsAway = team.teamId === match.homeTeamId ? "home" : "away";
        return `/match-view/${match.matchId}?metaPlaylist=${homeVsAway}Goals`;
      },
    },
    playlistLabel: "goals",
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "shots",
    statLabel: "shots",
    statCategory: "shots",
    statsObjectType: "shooterMF",
    format: (d) => d,
    linkToPlaylist: true,
    link: {
      getPlaylistLink: function ({ match, team }) {
        const homeVsAway = team.teamId === match.homeTeamId ? "home" : "away";
        return `/match-view/${match.matchId}?metaPlaylist=${homeVsAway}Shots`;
      },
    },
    playlistLabel: "shots",
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "shotGoalRatio",
    statLabel: "shot %",
    statCategory: "shot",
    statsObjectType: "shooterMF",
    format: (d) => `${parseInt(d * 100, 10)}%`,
    display: {
      check() {
        return true;
      },
    },
  },

  {
    statType: "missedShotsRetained",
    statLabel: "shooter M/F retained",
    statCategory: "shots",
    statsObjectType: "shooterMF",
    playlistLabel: "retentions",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "ratioOfMissedShotsRetained",
    statLabel: "shooter M/F retained %",
    statCategory: "shots",
    statsObjectType: "shooterMF",
    playlistLabel: "retentions",
    format: (d) => `${parseInt(d * 100, 10)}%`,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "hitKorfMissedShotsRetained",
    statLabel: "shooter M/F hit korf retained",
    statCategory: "shots",
    statsObjectType: "shooterMF",
    playlistLabel: "hit korf retentions",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "ratioOfHitKorfMissedShotsRetained",
    statLabel: "shooter M/F hit korf retained %",
    statCategory: "shots",
    statsObjectType: "shooterMF",
    playlistLabel: "hit korf retentions",
    format: (d) => `${parseInt(d * 100, 10)}%`,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "missedKorfMissedShotsRetained",
    statLabel: "shooter M/F missed korf retained",
    statCategory: "shots",
    statsObjectType: "shooterMF",
    playlistLabel: "missed korf retentions",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "ratioOfMissedKorfMissedShotsRetained",
    statLabel: "shooter M/F missed korf retained %",
    statCategory: "shots",
    statsObjectType: "shooterMF",
    playlistLabel: "missed korf retentions",
    format: (d) => `${parseInt(d * 100, 10)}%`,
    display: {
      check() {
        return true;
      },
    },
  },

  {
    statType: "missedShotsRetained",
    statLabel: "collector M/F retained",
    statCategory: "shots",
    statsObjectType: "collectorMF",
    playlistLabel: "retentions",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "ratioOfMissedShotsRetained",
    statLabel: "collector M/F retained %",
    statCategory: "shots",
    statsObjectType: "collectorMF",
    playlistLabel: "retentions",
    format: (d) => `${parseInt(d * 100, 10)}%`,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "hitKorfMissedShotsRetained",
    statLabel: "collector M/F hit korf retained",
    statCategory: "shots",
    statsObjectType: "collectorMF",
    playlistLabel: "hit korf retentions",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "ratioOfHitKorfMissedShotsRetained",
    statLabel: "collector M/F hit korf retained %",
    statCategory: "shots",
    statsObjectType: "collectorMF",
    playlistLabel: "hit korf retentions",
    format: (d) => `${parseInt(d * 100, 10)}%`,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "missedKorfMissedShotsRetained",
    statLabel: "collector M/F missed korf retained",
    statCategory: "shots",
    statsObjectType: "collectorMF",
    playlistLabel: "missed korf retentions",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "ratioOfMissedKorfMissedShotsRetained",
    statLabel: "collector M/F missed korf retained %",
    statCategory: "shots",
    statsObjectType: "collectorMF",
    playlistLabel: "missed korf retentions",
    format: (d) => `${parseInt(d * 100, 10)}%`,
    display: {
      check() {
        return true;
      },
    },
  },
];

export const teamsEnhancedStatTypeObjects = [
  {
    statType: "goals",
    statLabel: "goals",
    statCategory: "shots",
    hasGenderBreakdown: true,
    genderStatType: "shooterMF",
    format: (d) => d,
    yAxisValueType: "integer",
    linkToPlaylist: true,
    link: {
      getPlaylistLink: function ({ match, team }) {
        const homeVsAway = team.teamId === match.homeTeamId ? "home" : "away";
        return `/match-view/${match.matchId}?metaPlaylist=${homeVsAway}Goals`;
      },
    },
    playlistLabel: "goals",
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "shots",
    statLabel: "shots",
    statCategory: "shots",
    hasGenderBreakdown: true,
    genderStatType: "shooterMF",
    format: (d) => d,
    linkToPlaylist: true,
    link: {
      getPlaylistLink: function ({ match, team }) {
        const homeVsAway = team.teamId === match.homeTeamId ? "home" : "away";
        return `/match-view/${match.matchId}?metaPlaylist=${homeVsAway}Shots`;
      },
    },
    playlistLabel: "shots",
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "shotGoalRatio",
    statLabel: "shot percentage",
    statCategory: "shots",
    hasGenderBreakdown: true,
    genderStatType: "shooterMF",
    format: (d) => `${parseInt(d * 100, 10)}%`,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "missedShotsRetained",
    statLabel: "retentions",
    statCategory: "shots",
    hasGenderBreakdown: true,
    genderStatType: "collectorMF",
    playlistLabel: "retentions",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "ratioOfMissedShotsRetained",
    statLabel: "retention %",
    statCategory: "shots",
    showWithGenderBreakdown: true,
    playlistLabel: "retentions",
    format: (d) => `${parseInt(d * 100, 10)}%`,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "numberOfAttacks",
    statLabel: "number of attacks",
    statCategory: "attacks",
    linkToPlaylist: true,
    link: {
      getPlaylistLink: function ({ match, team }) {
        const homeVsAway = team.teamId === match.homeTeamId ? "home" : "away";
        return `/match-view/${match.matchId}?metaPlaylist=${homeVsAway}Attacks`;
      },
    },
    playlistLabel: "attacks",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
    hideChart: true,
  },
  {
    statType: "attackSuccess",
    statLabel: "attack success",
    statCategory: "attacks",
    linkToPlaylist: true,
    link: {
      getPlaylistLink: function ({ match, team }) {
        const homeVsAway = team.teamId === match.homeTeamId ? "home" : "away";
        return `/match-view/${match.matchId}?metaPlaylist=${homeVsAway}AttacksWithGoals`;
      },
    },
    playlistLabel: "attacks with a goal",
    format: (d) => `${parseInt(d * 100, 10)}%`,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "attacksWithNoShots",
    statLabel: "attacks no shots",
    statCategory: "attacks",
    yAxisValueType: "integer",
    playlistLabel: "attacks with no shots",
    curveType: "step",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "shotsPerAttack",
    statLabel: "shots per attack",
    statCategory: "attacks",
    format: (d) => parseInt(d * 10, 10) / 10,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "timeInAttack",
    statLabel: "time in attack",
    statCategory: "attacks",
    format: (d) => (d ? convertToMinutes(d) : null),
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "averageAttackDuration",
    statLabel: "av. attack duration",
    statCategory: "attacks",
    format: (d) => (d ? convertToSeconds(d) : null),
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "cards",
    statLabel: "cards",
    statCategory: "other",
    curveType: "step",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "numberOfSubs",
    statLabel: "substitutions",
    statCategory: "other",
    curveType: "step",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
  },
];

export const teamsStatTypeObjects = [
  {
    statType: "goals",
    statLabel: "goals",
    statCategory: "shots",
    format: (d) => d,
    yAxisValueType: "integer",
    linkToPlaylist: true,
    link: {
      getPlaylistLink: function ({ match, team }) {
        const homeVsAway = team.teamId === match.homeTeamId ? "home" : "away";
        return `/match-view/${match.matchId}?metaPlaylist=${homeVsAway}Goals`;
      },
    },
    playlistLabel: "goals",
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "shots",
    statLabel: "shots",
    statCategory: "shots",
    format: (d) => d,
    linkToPlaylist: true,
    link: {
      getPlaylistLink: function ({ match, team }) {
        const homeVsAway = team.teamId === match.homeTeamId ? "home" : "away";
        return `/match-view/${match.matchId}?metaPlaylist=${homeVsAway}Shots`;
      },
    },
    playlistLabel: "shots",
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "shotGoalRatio",
    statLabel: "shot percentage",
    statCategory: "shots",
    format: (d) => `${parseInt(d * 100, 10)}%`,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "ratioOfMissedShotsRetained",
    statLabel: "retention %",
    statCategory: "shots",
    playlistLabel: "retentions",
    format: (d) => `${parseInt(d * 100, 10)}%`,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "numberOfAttacks",
    statLabel: "number of attacks",
    statCategory: "attacks",
    linkToPlaylist: true,
    link: {
      getPlaylistLink: function ({ match, team }) {
        const homeVsAway = team.teamId === match.homeTeamId ? "home" : "away";
        return `/match-view/${match.matchId}?metaPlaylist=${homeVsAway}Attacks`;
      },
    },
    playlistLabel: "attacks",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
    hideChart: true,
  },
  {
    statType: "attackSuccess",
    statLabel: "attack success",
    statCategory: "attacks",
    linkToPlaylist: true,
    link: {
      getPlaylistLink: function ({ match, team }) {
        const homeVsAway = team.teamId === match.homeTeamId ? "home" : "away";
        return `/match-view/${match.matchId}?metaPlaylist=${homeVsAway}AttacksWithGoals`;
      },
    },
    playlistLabel: "attacks with a goal",
    format: (d) => `${parseInt(d * 100, 10)}%`,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "attacksWithNoShots",
    statLabel: "attacks no shots",
    statCategory: "attacks",
    yAxisValueType: "integer",
    playlistLabel: "attacks with no shots",
    curveType: "step",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "shotsPerAttack",
    statLabel: "shots per attack",
    statCategory: "attacks",
    format: (d) => parseInt(d * 10, 10) / 10,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "timeInAttack",
    statLabel: "time in attack",
    statCategory: "attacks",
    format: (d) => (d ? convertToMinutes(d) : null),
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "averageAttackDuration",
    statLabel: "av. attack duration",
    statCategory: "attacks",
    format: (d) => (d ? convertToSeconds(d) : null),
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "numberOfSubs",
    statLabel: "substitutions",
    statCategory: "other",
    curveType: "step",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
  },
];

export const divisionStatTypeObjects = [
  {
    statType: "goals",
    statLabel: "goals",
    statCategory: "goals",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "shots",
    statLabel: "shots",
    statCategory: "shots",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "shotGoalRatio",
    statLabel: "shot percentage",
    statCategory: "shots",
    format: (d) => `${parseInt(d * 100, 10)}%`,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "numberOfAttacks",
    statLabel: "number of attacks",
    statCategory: "attacks",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "attacksWithNoShots",
    statLabel: "attacks with no shots",
    statCategory: "attacks",
    format: (d) => d,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "shotsPerAttack",
    statLabel: "shots per attack",
    statCategory: "shots",
    format: (d) => parseInt(d * 10, 10) / 10,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "ratioOfMissedShotsRetained",
    statLabel: "retained",
    statCategory: "shots",
    format: (d) => `${parseInt(d * 100, 10)}%`,
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "averageAttackDuration",
    statLabel: "average attack duration",
    statCategory: "attacks",
    format: (d) => (d ? convertToMinutes(d) : null),
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "timeInAttack",
    statLabel: "time in attack",
    statCategory: "attacks",
    format: (d) => (d ? convertToMinutes(d) : null),
    display: {
      check() {
        return true;
      },
    },
  },
  {
    statType: "attackSuccess",
    statLabel: "attack success",
    statCategory: "attacks",
    format: (d) => `${parseInt(d * 100, 10)}%`,
    display: {
      check() {
        return true;
      },
    },
  },
];
