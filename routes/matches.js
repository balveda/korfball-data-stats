const express = require('express');
const router = express.Router();
const WKMatches = require('../models/wk/wkMatches');
const WkMatchPlayers = require('../models/wk/wkMatchPlayers');

const matchesController = require('../controllers/matches');

router.get('/allCompleteMatches/:limit?', async function (req, res) {
  const limit = req.params.limit ? parseInt(req.params.limit, 10) : null;
  const data = await matchesController.getCompleteMatches({
    limit,
  });
  res.json(data);
});

module.exports = router;

router.get('/allWkMatches', async function (req, res) {
  const data = await WKMatches.find();
  res.json(data);
});

router.get('/matchPlayers/:matchId', async function (req, res) {
  const matchId = parseInt(req.params.matchId, 10);
  const data = await WkMatchPlayers.find({ matchId });
  res.json(data);
});

module.exports = router;
