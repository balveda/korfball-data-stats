const express = require('express');
const router = express.Router();
const Matches = require('../models/matches');
const WkActions = require('../models/wk/wkActions');

const matchController = require('../controllers/match');
const klDataController = require('../controllers/klData');

router.get('/view/:matchId', async function (req, res) {
  try {
    const matchId = req.params.matchId;
    const match = await Matches.findOne({ matchId });
    const data = !match
      ? await klDataController.getKlMatchData(parseInt(matchId))
      : await matchController.getMatchViewData(matchId);
    if (data.error) {
      res.json({ error: data.error });
    } else {
      res.json(data);
    }
  } catch (err) {
    console.error(err);
    res.json({ error: err });
  }
});

router.get('/commentary/:matchId', async function (req, res) {
  try {
    const matchId = req.params.matchId;
    const data = await matchController.getMatchViewData(matchId);
    if (data.error) {
      res.json({ error: data.error });
    } else {
      res.json(data);
    }
  } catch (err) {
    console.error(err);
    res.json({ error: err });
  }
});

router.get('/capture/:matchId', async function (req, res) {
  const matchId = req.params.matchId;
  const data = await matchController.getMatchCaptureData(matchId);
  res.json(data);
});

router.post('/get-tagged-matchId', async function (req, res) {
  const { wkMatchId } = req.body;
  const data = await matchController.getTaggedMatchId({
    wkMatchId,
  });
  res.json(data);
});

router.post('/get-live-match-data', async function (req, res) {
  const { matchId, currentActionObject } = req.body;
  const data = await matchController.getLiveMatchData({
    matchId,
    currentActionObject,
  });
  res.json(data);
});

router.get('/actions/:matchId', async function (req, res) {
  try {
    const matchId = parseInt(req.params.matchId, 10);
    if (!matchId) throw new Error(`MatchId is not valid`);
    const data = await WkActions.find({ matchId }).sort({ _id: 1 });
    res.json(data);
  } catch (err) {
    console.error(err);
    res.json({ error: err });
  }
});

module.exports = router;
