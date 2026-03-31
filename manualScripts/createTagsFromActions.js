const { LOCAL_MONGO_URI } = require('../manualScripts/connectionStrings');
const mongoose = require('mongoose');
mongoose.set('strictQuery', true);
const WkMatches = require('../models/wk/wkMatches');
const WkActions = require('../models/wk/wkActions');
const Matches = require('../models/matches');
const Actions = require('../models/actions');
const MatchPlayers = require('../models/players');
const WkMatchPlayers = require('../models/wk/wkMatchPlayers');

const createTargetTags = ({ actions, tags, match }) => {
  const baseMatchTagTargets = [];
  const matchPeriodsArray = [...Array(match.matchPeriods)].map((_, i) => {
    return i;
  });
  const periodsSeconds = (match.gameLength / match.matchPeriods) * 60;
  const maxMatchTime = actions.reduce(
    (acc, val) => (val.matchTimeSeconds > acc ? val.matchTimeSeconds : acc),
    0,
  );

  matchPeriodsArray.forEach((matchPeriodIndex) => {
    const startTagId = `startPeriod${matchPeriodIndex + 1}`;
    if (!tags.find((t) => t.tagId === startTagId)) {
      baseMatchTagTargets.push({
        matchId: match.matchId,
        tagId: startTagId,
        matchTime: matchPeriodIndex * periodsSeconds,
        type: 'match',
        label:
          matchPeriodIndex === 0
            ? 'Start of match'
            : `Start period ${matchPeriodIndex + 1}`,
      });
    }
    const endTagId = `endPeriod${matchPeriodIndex + 1}`;
    if (!tags.find((t) => t.tagId === endTagId)) {
      baseMatchTagTargets.push({
        matchId: match.matchId,
        tagId: endTagId,
        matchTime:
          matchPeriodIndex === match.matchPeriods - 1
            ? maxMatchTime + 1
            : matchPeriodIndex * periodsSeconds + periodsSeconds - 1,
        type: 'match',
        label:
          matchPeriodIndex === match.matchPeriods - 1
            ? 'End of match'
            : `End period ${matchPeriodIndex + 1}`,
      });
    }
  });

  const actionTargetTags = actions.map((action) => {
    return {
      tagId: `actionIndex-${action.actionIndex}`,
      type: action.type,
      label: action.type,
      targetAction: action,
      actionIndex: action.actionIndex,
      matchTime: action.matchTimeSeconds,
      matchId: match.matchId,
    };
  });
  return [...baseMatchTagTargets, ...actionTargetTags]
    .map((t) => {
      t.completed = !!tags.find((tag) => tag.tagId === t.tagId);
      return t;
    })
    .sort((a, b) => a.matchTime - b.matchTime);
};

const getWkPlayerIdFromPlayerId = (playerId, players) =>
  players.find((p) => p.playerId === playerId).clonePlayerId;
const getPlayerIdFromWkPlayerId = (wkPlayerId, players) =>
  players.find((p) => p.clonePlayerId === wkPlayerId).playerId;

(async function example() {
  try {
    console.info('started');
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const matchIds = [
        2513, 2274, 2661, 1759, 2291, 1775, 513, 2666, 2641, 2908, 2501, 2449,
        2680, 2459, 2489, 2281, 2297, 2662, 1607, 2658, 2509, 1568, 2458, 2640,
        2665, 1748, 2651, 2644, 2515, 2671, 2672, 1975, 2664, 2668, 2669, 2681,
        2647, 1768, 2298, 2805, 2579, 2648, 2517, 2682, 1800, 2650, 2659, 2660,
        2522, 1874, 2683, 2656, 2673, 2526, 2428, 2646, 2654, 2667, 2265, 1780,
        2645, 2440, 2663, 2670, 1881, 2643, 2657, 2433, 2268, 2430, 2259, 2301,
        2676, 2523, 2295, 2677, 2272, 2803, 2649, 3275, 3287, 2863, 2653, 2508,
        2427, 2520, 2642, 2678, 2936, 1974, 2679, 3276,
      ];

      const matches = await Matches.find({
        wkMatchId: { $in: matchIds },
      }).limit(1);
      for (const match of matches) {
        const wkMatch = await WkMatches.findOne({ matchId: match.wkMatchId });
        const wkActions = await WkActions.find({ matchId: match.wkMatchId });
        const actions = await Actions.find({ matchId: match.matchId });
        const matchPlayers = await MatchPlayers.find({
          matchId: match.matchId,
        });
        const wkMatchPlayers = await WkMatchPlayers.find({
          matchId: match.wkMatchId,
        });
        const targetTags = createTargetTags({
          match: wkMatch,
          actions: wkActions,
          tags: [],
        });
        const tags = targetTags
          .map((t) => {
            switch (t.type) {
              case 'match':
                return {
                  tagId: t.tagId,
                  videoTime: 0,
                  timestamp: Date.now(),
                  type: t.type,
                  label: t.label,
                  matchTime: t.matchTime,
                  matchId: t.matchId,
                };
              case 'score':
                const action = actions.find(a=>{
                    return a.goal 
                })
                return {
                  tagId: t.tagId,
                  videoTime: 0,
                  timestamp: Date.now(),
                  type: t.type,
                  label: t.label,
                  matchTime: t.matchTime,
                  matchId: t.matchId,
                };
              default: {
                return {
                  tagId: t.tagId,
                  videoTime: 0,
                  timestamp: Date.now(),
                  type: t.type,
                  label: t.label,
                  matchTime: t.matchTime,
                  matchId: t.matchId,
                };
              }
            }
          })
          .sort((a, b) => a.matchTime - b.matchTime);
        console.log(tags);
      }
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    console.info('done');
    process.exit();
  }
})();
