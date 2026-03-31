export const defaultPlaylistObject = {
  playFromBeginning: true,
  playerIds: [],
  teamIds: [],
  startActionId: "startActionId",
  endActionId: null,
  skipClockStopped: true,
  playerGenderFilters: [],
  divisionFilters: [],
  loop: false,
  excludedActions: [],
  excludedAttacks: [],
  showFullAttacks: false,
  showMissedPenalties: false,
  showBlockedShots: false,
  skipDelay: 5,
  includeDecisionTypes: ["penalty", "freePass"],
  allIncludeDecisionTypes: ["penalty", "freePass"],
  includeActionTypes: ["shot"],
  allIncludeActionTypes: ["shot", "whistle"],
  playlistTypes: ["highlights"],
  metaPlaylistTitle: null,
  allPlaylistTypes: ["complete", "highlights"],
  includeShotTypes: ["open", "freePass", "penalty"],
  allIncludeShotTypes: ["open", "freePass", "penalty"],
  includeShotOutcomes: ["goal"],
  allIncludeShotOutcomes: ["goal", "hit", "missed", "blocked", "defended"],
  includePossessionOutcomes: ["retained", "lost"],
  allIncludePossessionOutcomes: ["retained", "lost"],
  includeWhistleTypes: ["penalties", "freePass", "defended"],
  allIncludeWhistleTypes: ["penalties", "freePass", "defended"],
  includeTeamRoles: ["home", "away"],
  allIncludeTeamRoles: ["home", "away"],
};

export const playersPlaylistObject = {
  selectedPlayerIds: [],
  includeStatTypes: ["shots"],
  allIncludeStatTypes: ["shots", "collections", "assists"],
  includeShotTypes: ["open", "freePass", "penalty"],
  allIncludeShotTypes: ["open", "freePass", "penalty"],
  includeShotOutcomes: ["goal", "hit", "missed", "blocked", "defended"],
  allIncludeShotOutcomes: ["goal", "hit", "missed", "blocked", "defended"],
  includePossessionOutcomes: ["retained", "lost"],
  allIncludePossessionOutcomes: ["retained", "lost"],
  playlistType: "players",
  playlistTab: "players",
  title: "player playlist",
};

export const playersPlaylistFilters = [
  {
    filterType: "includeStatTypes",
    filterFormat: "outlineButtonGroup",
    options: [
      { label: "shots", value: "shots" },
      { label: "collections", value: "collections" },
      { label: " goal assists", value: "assists" },
    ],
    command: "UPDATE_PLAYERS_STAT_TYPES",
  },
  {
    filterType: "includeShotTypes",
    filterFormat: "buttonGroup",
    description: "shot type",
    options: [
      { label: "open", value: "open" },
      { label: "free-pass", value: "freePass" },
      { label: "penalty", value: "penalty" },
    ],
    command: "UPDATE_INCLUDE_SHOT_TYPES",
  },
  {
    filterType: "includeShotOutcomes",
    filterFormat: "buttonGroup",
    description: "shot outcome",
    options: [
      { label: "goal", value: "goal" },
      { label: "hit", value: "hit" },
      { label: "missed", value: "missed" },
      { label: "blocked", value: "blocked" },
      { label: "defended", value: "defended" },
    ],
    command: "UPDATE_INCLUDE_SHOT_OUTCOMES",
  },
  {
    filterType: "includePossessionOutcomes",
    filterFormat: "buttonGroup",
    description: "possession after shot",
    options: [
      { label: "retained/goal", value: "retained" },
      { label: "lost", value: "lost" },
    ],
    command: "UPDATE_INCLUDE_POSSESSION_OUTCOMES",
  },
];

export const shotsPlaylistObject = {
  teamsFilter: ["home", "away"],
  allTeamsFilter: ["home", "away"],
  divisionsFilter: ["homeA", "homeD", "awayA", "awayD"],
  allDivisionsFilter: ["homeA", "homeD", "awayA", "awayD"],
  includeShotTypes: ["open", "freePass", "penalty"],
  allIncludeShotTypes: ["open", "freePass", "penalty"],
  includeShotOutcomes: ["goal"],
  allIncludeShotOutcomes: ["goal", "hit", "missed", "blocked", "defended"],
  includePossessionOutcomes: ["retained", "lost"],
  allIncludePossessionOutcomes: ["retained", "lost"],
  playlistType: "shots",
  playlistTab: "shots",
  title: "shots playlist",
};

export const shotsPlaylistFilters = [
  {
    filterType: "teamsFilter",
    description: "",
    command: "UPDATE_TEAMS_FILTER",
  },
  {
    filterType: "divisionsFilter",
    description: "",
    command: "UPDATE_DIVISIONS_FILTER",
  },
  {
    filterType: "includeShotTypes",
    filterFormat: "buttonGroup",
    description: "shot type",
    options: [
      { label: "open", value: "open" },
      { label: "free-pass", value: "freePass" },
      { label: "penalty", value: "penalty" },
    ],
    command: "UPDATE_INCLUDE_SHOT_TYPES",
  },
  {
    filterType: "includeShotOutcomes",
    filterFormat: "buttonGroup",
    description: "shot outcome",
    options: [
      { label: "goal", value: "goal" },
      { label: "hit", value: "hit" },
      { label: "missed", value: "missed" },
      { label: "blocked", value: "blocked" },
      { label: "defended", value: "defended" },
    ],
    command: "UPDATE_INCLUDE_SHOT_OUTCOMES",
  },
  {
    filterType: "includePossessionOutcomes",
    filterFormat: "buttonGroup",
    description: "possession after shot",
    options: [
      { label: "retained/goal", value: "retained" },
      { label: "lost", value: "lost" },
    ],
    command: "UPDATE_INCLUDE_POSSESSION_OUTCOMES",
  },
];

export const attacksPlaylistObject = {
  teamsFilter: ["home", "away"],
  allTeamsFilter: ["home", "away"],
  divisionsFilter: ["homeA", "homeD", "awayA", "awayD"],
  allDivisionsFilter: ["homeA", "homeD", "awayA", "awayD"],
  maxShots: 0,
  minShotsInRange: 0,
  maxShotsInRange: 100,
  attacksWithGoals: true,
  playlistType: "attacks",
  playlistTab: "attacks",
  title: "attacks playlist",
};

export const attacksPlaylistFilters = [
  {
    filterType: "teamsFilter",
    description: "",
    command: "UPDATE_TEAMS_FILTER",
  },
  {
    filterType: "divisionsFilter",
    description: "",
    command: "UPDATE_DIVISIONS_FILTER",
  },
  {
    filterType: "attacksWithGoals",
    filterFormat: "switch",
    description: "show only attacks with a goal",
    command: "UPDATE_ATTACKS_WITH_GOALS",
  },
  {
    filterType: "numberOfShots",
    filterFormat: "range",
    description: "number of shots in attack",
  },
];

export const playlistFilters = [
  {
    filterType: "teamsToggle",
    description: "",
    playlistCommand: "UPDATE_TEAM_ROLES",
    groupProperty: "includeTeamRoles",
    showFilter: {
      checkShow({ playlistObject }) {
        return playlistObject.playlistTypes.includes("highlights");
      },
    },
  },
  {
    filterType: "buttonGroup",
    description: "shot outcome",
    groupLabels: ["goal", "hit", "missed", "blocked", "defended"],
    groupValues: ["goal", "hit", "missed", "blocked", "defended"],
    playlistCommand: "UPDATE_SHOT_OUTCOMES",
    groupProperty: "includeShotOutcomes",
    showFilter: {
      checkShow({ playlistObject }) {
        return (
          playlistObject.playlistTypes.includes("highlights") &&
          playlistObject.includeActionTypes.includes("shot")
        );
      },
    },
  },
  {
    filterType: "buttonGroup",
    description: "shot type",
    groupLabels: ["open", "free-pass", "penalty"],
    groupValues: ["open", "freePass", "penalty"],
    playlistCommand: "UPDATE_INCLUDE_SHOT_TYPES",
    groupProperty: "includeShotTypes",
    showFilter: {
      checkShow({ playlistObject }) {
        return (
          playlistObject.includeActionTypes.includes("shot") &&
          playlistObject.playlistTypes.includes("highlights")
        );
      },
    },
  },
  {
    filterType: "buttonGroup",
    description: "possession after shot",
    groupLabels: ["retained/goal", "lost"],
    groupValues: ["retained", "lost"],
    playlistCommand: "UPDATE_POSSESSION_OUTCOMES",
    groupProperty: "includePossessionOutcomes",
    showFilter: {
      checkShow({ playlistObject }) {
        return (
          playlistObject.playlistTypes.includes("highlights") &&
          playlistObject.includeActionTypes.includes("shot")
        );
      },
    },
  },

  {
    filterType: "switch",
    description: "missed penalties",
    playlistCommand: "TOGGLE_SHOW_MISSED_PENALTIES",
    valueField: "showMissedPenalties",
    showFilter: {
      checkShow({ playlistObject }) {
        return (
          playlistObject.playlistTypes.includes("highlights") &&
          playlistObject.includeShotOutcomes.includes("goal")
        );
      },
    },
  },
  {
    filterType: "switch",
    description: "blocked shots",
    playlistCommand: "TOGGLE_SHOW_BLOCKED_SHOTS",
    valueField: "showBlockedShots",
    showFilter: {
      checkShow({ playlistObject }) {
        return (
          playlistObject.playlistTypes.includes("highlights") &&
          playlistObject.includeShotOutcomes.includes("goal") &&
          !playlistObject.includeShotOutcomes.includes("blocked")
        );
      },
    },
  },
  {
    filterType: "switch",
    description: "play from start of match",
    playlistCommand: "TOGGLE_PLAY_FROM_BEGINNING",
    valueField: "playFromBeginning",
    displayWithCommand: "updateTeamRoles",
    showFilter: {
      checkShow({ playlistObject }) {
        return playlistObject.playlistTypes.includes("highlights");
      },
    },
  },
];

export const metaPlaylists = [
  {
    metaPlaylistType: "highlights",
    title: "Highlights",
    description: "All goals, missed penalties, blocked shots and key fouls",
    playlistObject: {
      teamsFilter: ["home", "away"],
      divisionsFilter: ["homeA", "homeD", "awayA", "awayD"],
      includeShotTypes: ["open", "freePass", "penalty"],
      allIncludeShotTypes: ["open", "freePass", "penalty"],
      includeShotOutcomes: ["goal"],
      includePossessionOutcomes: ["retained", "lost"],
      showFouls: true,
      showMissedPenalties: true,
      showBlockedShots: true,
      playlistType: "shots",
      metaPlaylistType: "highlights",
      playlistTab: "highlights",
      title: "highlights playlist",
    },
  },
  {
    metaPlaylistType: "justTheGoals",
    title: "Just the goals",
    description: "All the goals in the match",
    playlistObject: {
      teamsFilter: ["home", "away"],
      divisionsFilter: ["homeA", "homeD", "awayA", "awayD"],
      includeShotTypes: ["open", "freePass", "penalty"],
      allIncludeShotTypes: ["open", "freePass", "penalty"],
      includeShotOutcomes: ["goal"],
      includePossessionOutcomes: ["retained", "lost"],
      playlistType: "shots",
      metaPlaylistType: "justTheGoals",
      playlistTab: "highlights",
      title: "goals playlist",
    },
  },
  {
    metaPlaylistType: "goalsAndDecisions",
    title: "Goals and fouls",
    description:
      "All goals with free-pass and penalty decisions that led to the goal",
    playlistObject: {
      teamsFilter: ["home", "away"],
      divisionsFilter: ["homeA", "homeD", "awayA", "awayD"],
      includeShotTypes: ["open", "freePass", "penalty"],
      allIncludeShotTypes: ["open", "freePass", "penalty"],
      includeShotOutcomes: ["goal"],
      includePossessionOutcomes: ["retained", "lost"],
      showFouls: true,
      playlistType: "shots",
      metaPlaylistType: "goalsAndDecisions",
      playlistTab: "highlights",
      title: "goals playlist",
    },
  },
  {
    metaPlaylistType: "attacksWithGoals",
    title: "Attacks with goals",
    description: "All attacks with a goal scored",
    playlistObject: {
      teamsFilter: ["home", "away"],
      allTeamsFilter: ["home", "away"],
      divisionsFilter: ["homeA", "homeD", "awayA", "awayD"],
      allDivisionsFilter: ["homeA", "homeD", "awayA", "awayD"],
      minShotsInRange: 0,
      maxShotsInRange: 100,
      attacksWithGoals: true,
      playlistType: "attacks",
      metaPlaylistType: "attacksWithGoals",
      playlistTab: "highlights",
      title: "attacks playlist",
    },
  },
  {
    metaPlaylistType: "homeAttacksWithGoals",
    hideInLists: true,
    title: "Home team attacks with goals",
    description: "All home team attacks with a goal scored",
    playlistObject: {
      teamsFilter: ["home"],
      allTeamsFilter: ["home", "away"],
      divisionsFilter: ["homeA", "homeD"],
      allDivisionsFilter: ["homeA", "homeD", "awayA", "awayD"],
      minShotsInRange: 0,
      maxShotsInRange: 100,
      attacksWithGoals: true,
      playlistType: "attacks",
      metaPlaylistType: "homeAttacksWithGoals",
      playlistTab: "highlights",
      title: "Home team attacks with goals playlist",
    },
  },
  {
    metaPlaylistType: "awayAttacksWithGoals",
    hideInLists: true,
    title: "Away team attacks with goals",
    description: "All away team attacks with a goal scored",
    playlistObject: {
      teamsFilter: ["away"],
      allTeamsFilter: ["home", "away"],
      divisionsFilter: ["awayA", "awayD"],
      allDivisionsFilter: ["homeA", "homeD", "awayA", "awayD"],
      minShotsInRange: 0,
      maxShotsInRange: 100,
      attacksWithGoals: true,
      playlistType: "attacks",
      metaPlaylistType: "awayAttacksWithGoals",
      playlistTab: "highlights",
      title: "Away team attacks with goals playlist",
    },
  },
  {
    metaPlaylistType: "homeAttacks",
    hideInLists: true,
    title: "Home team attacks",
    description: "All home team attacks",
    playlistObject: {
      teamsFilter: ["home"],
      allTeamsFilter: ["home", "away"],
      divisionsFilter: ["homeA", "homeD"],
      allDivisionsFilter: ["homeA", "homeD", "awayA", "awayD"],
      minShotsInRange: 0,
      maxShotsInRange: 100,
      attacksWithGoals: false,
      playlistType: "attacks",
      metaPlaylistType: "homeAttacks",
      playlistTab: "highlights",
      title: "Home team attacks playlist",
    },
  },
  {
    metaPlaylistType: "awayAttacks",
    hideInLists: true,
    title: "Away team attacks",
    description: "All away team attacks",
    playlistObject: {
      teamsFilter: ["away"],
      allTeamsFilter: ["home", "away"],
      divisionsFilter: ["awayA", "awayD"],
      allDivisionsFilter: ["homeA", "homeD", "awayA", "awayD"],
      minShotsInRange: 0,
      maxShotsInRange: 100,
      attacksWithGoals: false,
      playlistType: "attacks",
      metaPlaylistType: "awayAttacks",
      playlistTab: "highlights",
      title: "Away team attacks playlist",
    },
  },
  {
    metaPlaylistType: "homeGoals",
    hideInLists: true,
    title: "Home team goals",
    description: "All home team goals in the match",
    playlistObject: {
      teamsFilter: ["home"],
      divisionsFilter: ["homeA", "homeD"],
      includeShotTypes: ["open", "freePass", "penalty"],
      allIncludeShotTypes: ["open", "freePass", "penalty"],
      includeShotOutcomes: ["goal"],
      includePossessionOutcomes: ["retained", "lost"],
      playlistType: "shots",
      metaPlaylistType: "homeGoals",
      playlistTab: "highlights",
      title: "Home team goals playlist",
    },
  },
  {
    metaPlaylistType: "awayGoals",
    hideInLists: true,
    title: "Away team goals",
    description: "All away team goals in the match",
    playlistObject: {
      teamsFilter: ["away"],
      divisionsFilter: ["awayA", "awayD"],
      includeShotTypes: ["open", "freePass", "penalty"],
      allIncludeShotTypes: ["open", "freePass", "penalty"],
      includeShotOutcomes: ["goal"],
      includePossessionOutcomes: ["retained", "lost"],
      playlistType: "shots",
      metaPlaylistType: "awayGoals",
      playlistTab: "highlights",
      title: "Away team goals playlist",
    },
  },
  {
    metaPlaylistType: "homeShots",
    hideInLists: true,
    title: "Home team shots",
    description: "All home team shots in the match",
    playlistObject: {
      teamsFilter: ["home"],
      divisionsFilter: ["homeA", "homeD"],
      includeShotTypes: ["open", "freePass", "penalty"],
      allIncludeShotTypes: ["open", "freePass", "penalty"],
      includeShotOutcomes: ["goal", "hit", "missed", "blocked", "defended"],
      allIncludeShotOutcomes: ["goal", "hit", "missed", "blocked", "defended"],
      includePossessionOutcomes: ["retained", "lost"],
      playlistType: "shots",
      metaPlaylistType: "homeShots",
      playlistTab: "highlights",
      title: "Home team goals playlist",
    },
  },
  {
    metaPlaylistType: "awayShots",
    hideInLists: true,
    title: "Away team shots",
    description: "All away team shots in the match",
    playlistObject: {
      teamsFilter: ["away"],
      divisionsFilter: ["awayA", "awayD"],
      includeShotTypes: ["open", "freePass", "penalty"],
      allIncludeShotTypes: ["open", "freePass", "penalty"],
      includeShotOutcomes: ["goal", "hit", "missed", "blocked", "defended"],
      allIncludeShotOutcomes: ["goal", "hit", "missed", "blocked", "defended"],
      includePossessionOutcomes: ["retained", "lost"],
      playlistType: "shots",
      metaPlaylistType: "awayShots",
      playlistTab: "highlights",
      title: "Away team goals playlist",
    },
  },
];

export const metaPlaylistFilters = [];

export const teamPlaylistObject = {
  maxShots: 0,
  minShotsInRange: 0,
  maxShotsInRange: 100,
  attacksWithGoals: true,
  playlistType: "attacks",
  playlistTab: "attacks",
  title: "attacks playlist",
  includeShotOutcomes: ["goal"],
  allIncludeShotOutcomes: ["goal", "hit", "missed", "blocked", "defended"],
};

export const teamPlaylistFilters = [
  {
    filterType: "attacksWithGoals",
    filterFormat: "switch",
    description: "show only attacks with a goal",
    command: "UPDATE_ATTACKS_WITH_GOALS",
  },
  {
    filterType: "numberOfShots",
    filterFormat: "range",
    description: "number of shots in attack",
  },
  {
    filterType: "includeShotOutcomes",
    filterFormat: "buttonGroup",
    description: "shot outcome",
    options: [
      { label: "goal", value: "goal" },
      { label: "hit", value: "hit" },
      { label: "missed", value: "missed" },
      { label: "blocked", value: "blocked" },
      { label: "defended", value: "defended" },
    ],
    command: "UPDATE_INCLUDE_SHOT_OUTCOMES",
  },
];

export const teamPlaylists = [
  {
    param: "all-attacks-with-a-goal",
    label: "All attacks with a goal",
    durationAttribute: "timeInAttackWithGoals",
    countAttribute: "numberOfGoals",
    playlistType: "attacks",
    isAttackPlaylist: true,
    domain: "team",
  },
  {
    param: "all-attacks",
    label: "All attacks",
    durationAttribute: "timeInAttack",
    countAttribute: "numberOfAttacks",
    playlistType: "attacks",
    isAttackPlaylist: true,
    domain: "team",
  },

  {
    param: "all-goals",
    label: "All goals",
    durationAttribute: null,
    countAttribute: "numberOfGoals",
    playlistType: "goal",
    isAttackPlaylist: true,
    domain: "team",
  },
  {
    param: "all-shots",
    label: "All shots",
    durationAttribute: null,
    countAttribute: "numberOfShots",
    playlistType: "shots",
    isAttackPlaylist: true,
    domain: "team",
  },
  {
    param: "all-defences-with-a-goal",
    label: "All attacks with a goal against",
    durationAttribute: "timeInDefenceWithGoals",
    countAttribute: "numberOfGoalsAgainst",
    playlistType: "attacks",
    isAttackPlaylist: false,
    domain: "team",
  },
  {
    param: "all-defences",
    label: "All defences",
    durationAttribute: "timeInDefence",
    countAttribute: "numberOfDefences",
    playlistType: "attacks",
    isAttackPlaylist: false,
    domain: "team",
  },

  {
    param: "all-goals-against",
    label: "All goals against",
    durationAttribute: null,
    countAttribute: "numberOfGoalsAgainst",
    playlistType: "goals",
    isAttackPlaylist: false,
    domain: "team",
  },
];
// not in use
export const playerPlaylists = [
  {
    param: "all-shots",
    label: "All shots",
    countAttribute: "numberOfShots",
    playlistType: "shots",
  },
  {
    param: "all-goals",
    label: "All goals",
    countAttribute: "numberOfGoals",
    playlistType: "goals",
  },
  {
    param: "all-attacks-with-a-goal",
    label: "All attacks with a goal",
    durationAttribute: "timeInAttackWithGoals",
    countAttribute: "numberOfGoals",
    playlistType: "attacks",
  },
  {
    param: "all-assists",
    label: "All allAssists",
    countAttribute: "numberOfAssists",
    playlistType: "goals",
  },
];

export const decisionsPlaylistObject = {
  includeWhistleTypes: ["penalty", "freePass"],
  allIncludeWhistleTypes: ["penalty", "freePass", "restart"],
  showCards: true,
  playlistType: "referee",
  playlistTab: "referee",
  title: "whistles playlist",
};

export const decisionsPlaylistFilters = [
  {
    filterType: "includeWhistleTypes",
    filterFormat: "buttonGroup",
    description: "whistle type",
    options: [
      { label: "penalty", value: "penalty" },
      { label: "free-pass", value: "freePass" },
      { label: "restart", value: "restart" },
    ],
    command: "UPDATE_INCLUDE_WHISTLE_TYPES",
  },
  {
    filterType: "showCards",
    filterFormat: "switch",
    description: "show cards",
    command: "UPDATE_SHOW_CARDS",
  },
];

export const defaultPlaylistTypes = [
  {
    param: "all-attacks-with-a-goal",
    label: "All attacks with a goal",
    durationAttribute: "timeInAttackWithGoals",
    countAttribute: "numberOfGoals",
    playlistType: "attacks",
    isAttackPlaylist: true,
    domain: "team",
  },
  {
    param: "all-attacks",
    label: "All attacks",
    durationAttribute: "timeInAttack",
    countAttribute: "numberOfAttacks",
    playlistType: "attacks",
    isAttackPlaylist: true,
    domain: "team",
  },

  {
    param: "all-goals",
    label: "All goals",
    durationAttribute: null,
    countAttribute: "numberOfGoals",
    playlistType: "goal",
    isAttackPlaylist: true,
    domain: "team",
  },
  {
    param: "all-shots",
    label: "All shots",
    durationAttribute: null,
    countAttribute: "numberOfShots",
    playlistType: "shots",
    isAttackPlaylist: true,
    domain: "team",
  },
  {
    param: "all-defences-with-a-goal",
    label: "All attacks with a goal against",
    durationAttribute: "timeInDefenceWithGoals",
    countAttribute: "numberOfGoalsAgainst",
    playlistType: "attacks",
    isAttackPlaylist: false,
    domain: "team",
  },
  {
    param: "all-defences",
    label: "All defences",
    durationAttribute: "timeInDefence",
    countAttribute: "numberOfDefences",
    playlistType: "attacks",
    isAttackPlaylist: false,
    domain: "team",
  },

  {
    param: "all-goals-against",
    label: "All goals against",
    durationAttribute: null,
    countAttribute: "numberOfGoalsAgainst",
    playlistType: "goals",
    isAttackPlaylist: false,
    domain: "team",
  },
];
