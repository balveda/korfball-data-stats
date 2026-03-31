/* eslint-disable no-undef */
/* eslint-disable no-unused-vars */
const getMatchPlayersData = async (matchId) => {
  const match = await WkMatches.findOne({ matchId });
  if (!match) return;
  const playersData = [];
  const players = await WkMatchPlayers.find({ matchId });
  for (const player of players) {
    const playerMatches = await WkMatchPlayers.find({
      playerId: player.playerId,
    });
    const numberOfGoals = await WkActions.count({
      playerId: player.playerId,
      type: "score",
    });
    const subActions = await WkActions.find({
      $or: [
        {
          playerInId: player.playerId,
        },
        { playerOutId: player.playerId },
      ],
    });
    playersData.push({
      playerId: player.playerId,
      playerMatches,
      subActions,
      numberOfGoals,
    });
  }
  const teams = await WkTeams.find();
  const matchTeamIds = [match.homeTeamId, match.awayTeamId];
  const matches = await WkMatches.find({
    $or: [
      { homeTeamId: { $in: matchTeamIds } },
      { awayTeamId: { $in: matchTeamIds } },
    ],
  });
  return { playersData, teams, matches };
};

const getWkCompetitionPlayers = async ({ competitionId }) => {
  const competitionPlayerIds = await WkMatchPlayers.find({
    competitionId,
  }).distinct("playerId");

  const players = await WkPlayers.find({
    playerId: { $in: competitionPlayerIds },
  });
  return players;
};
const getWkMatchData = async ({ matchId }) => {
  try {
    const match = await WkMatches.findOne({ matchId });
    const actions = await WkActions.find({ matchId }).sort({ _id: 1 });
    const matchPlayers = await WkMatchPlayers.find({ matchId });
    const matchPlayerIds = matchPlayers.map((p) => p.playerId);
    const wkPlayers = await WkPlayers.find({
      playerId: { $in: matchPlayerIds },
    });
    const teams = await WkTeams.find({
      teamId: { $in: [match.homeTeamId, match.awayTeamId] },
    });
    return { match, actions, matchPlayers, wkPlayers, teams };
  } catch (err) {
    return { error: err.message };
  }
};

// not in use
const auditCompetition = async ({ competitionId }) => {
  try {
    const competition = await WkCompetitions.findOne({ competitionId });
    if (!competition) throw new Error("Invalid competitionId");
    const malePlayerIds = await WkMatchPlayers.find({
      competitionId,
      playerGender: "male",
    }).distinct("playerId");
    const femalePlayerIds = await WkMatchPlayers.find({
      competitionId,
      playerGender: "female",
    }).distinct("playerId");

    const matches = await WkMatches.find({ competitionId });
    const matchIds = matches.map((m) => m.matchId);
    const numberOfMatches = matchIds.length;
    const actions = await WkActions.find({ competitionId, type: "score" });
    const lastActions = await WkActions.aggregate(
      [
        {
          $match: {
            matchId: { $in: matchIds },
          },
        },
        {
          $sort: { matchId: 1, _id: -1 },
        },
        {
          $group: {
            _id: "$matchId",
            lastWkAction: { $first: "$$ROOT" },
          },
        },
        {
          $replaceRoot: { newRoot: "$lastWkAction" },
        },
      ],
      (err, results) => {
        if (err) {
          console.error(err);
        } else {
          console.info(results);
        }
      }
    );

    const totalMatchTimeSeconds = lastActions.reduce(
      (acc, val) => acc + val.matchTimeSeconds,
      0
    );
    const totalGoals = lastActions.reduce(
      (acc, val) => acc + val.totalScore,
      0
    );

    const maleSubstitutions = await WkActions.count({
      competitionId,
      type: "substitution",
      playerInId: { $in: malePlayerIds },
    });
    const femaleSubstitutions = await WkActions.count({
      type: "substitution",
      competitionId,
      playerInId: { $in: femalePlayerIds },
    });
    const maleGoals = await WkActions.count({
      competitionId,
      type: "score",
      playerId: { $in: malePlayerIds },
    });
    const femaleGoals = await WkActions.count({
      type: "score",
      competitionId,
      playerId: { $in: femalePlayerIds },
    });
    const maleGoalsPenalty = await WkActions.count({
      competitionId,
      type: "score",
      score_type: "Penalty shot",
      playerId: { $in: malePlayerIds },
    });
    const femaleGoalsPenalty = await WkActions.count({
      competitionId,
      type: "score",
      score_type: "Penalty shot",
      playerId: { $in: femalePlayerIds },
    });
    const scoreTypes = await WkActions.find({
      competitionId,
      type: "score",
    }).distinct("score_type");
    const matchObjects = [];
    const problems = [];
    for (const match of matches) {
      const matchGoals = actions.filter(
        (a) => a.matchId === match.matchId && a.type === "score"
      ).length;
      const lastAction = lastActions.find((m) => m.matchId === match.matchId);
      if (lastAction.totalScore !== matchGoals) {
        lastAction.comment = "expected goals" + matchGoals;
        problems.push({ ...lastAction, matchGoals });
      }
      const matchMaleGoals = actions.filter(
        (a) =>
          a.matchId === match.matchId &&
          a.type === "score" &&
          malePlayerIds.includes(a.playerId)
      ).length;
      const matchFemaleGoals = actions.filter(
        (a) =>
          a.matchId === match.matchId &&
          a.type === "score" &&
          femalePlayerIds.includes(a.playerId)
      ).length;
      matchObjects.push({
        matchId: match.matchId,
        numberOfActions: actions.filter((m) => m.matchId === match.matchId)
          .length,
        totalScore: lastAction.totalScore,
        matchGoals,
        matchMaleGoals,
        matchFemaleGoals,
        check: matchGoals === lastAction.totalScore,
      });
    }
    const suspect = await WkActions.find({
      competitionId,
      type: "score",
      matchId: { $nin: matchIds },
    });
    return {
      lastActionsLength: lastActions.length,
      suspect,
      matchObjects,
      problems,
      totalMatchTimeSeconds,
      numberOfMatches,
      averageMatchTime: totalMatchTimeSeconds / numberOfMatches,
      totalGoals,
      totes: maleGoals + femaleGoals,
      check: matchObjects.reduce((acc, val) => acc + val.matchGoals, 0),
      maleSubstitutions,
      femaleSubstitutions,
      scoreTypes,
      maleGoals,
      checkMaleGoals: matchObjects.reduce((acc, val) => acc + val.maleGoals, 0),
      maleGoalsPenalty,
      femaleGoals,
      checkFealeGoals: matchObjects.reduce(
        (acc, val) => acc + val.femaleGoals,
        0
      ),
      femaleGoalsPenalty,
      numberOfPlayers: malePlayerIds.length + femalePlayerIds.length,
    };
  } catch (err) {
    return { error: err.message };
  }
};
