export const matchesSortItems = [
  {
    id: "featuredMatches",
    label: "Featured matches",
    sortFunction: (a, b) =>
      a.featuredMatch === b.featuredMatch ? 0 : a.featuredMatch ? 1 : -1,
  },
  {
    id: "recentlyAdded",
    label: "Recently added matches",
    sortFunction: (a, b) => new Date(b.matchCreated) - new Date(a.matchCreated),
  },
  {
    id: "recentlyPlayed",
    label: "Recently played matches",
    sortFunction: (a, b) => new Date(b.date) - new Date(a.date),
  },
  {
    id: "oldestPlayed",
    label: "Oldest played matches",
    sortFunction: (a, b) => new Date(a.date) - new Date(b.date),
  },
  {
    id: "mostGoals",
    label: "Matches with most goals",
    sortFunction: (a, b) => b.totalScore - a.totalScore,
  },
  {
    id: "changesOfLead",
    label: "Matches with most lead changes",
    sortFunction: (a, b) => b.changesOfLead - a.changesOfLead,
  },
];

export const captureMatchesSortItems = [
  {
    id: "recentlyAdded",
    label: "Recently added",
    sortFunction: (a, b) => new Date(b.matchCreated) - new Date(a.matchCreated),
  },
  {
    id: "recentlyPlayed",
    label: "Recently played",
    sortFunction: (a, b) => new Date(b.date) - new Date(a.date),
  },
  {
    id: "oldestPlayed",
    label: "Oldest played",
    sortFunction: (a, b) => new Date(a.date) - new Date(b.date),
  },
  {
    id: "competition",
    label: "By competition",
  },
];
