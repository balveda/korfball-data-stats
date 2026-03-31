const express = require('express');
const router = express.Router();

const competitionsController = require('../controllers/competitions');
const WkCompetitions = require('../models/wk/wkCompetitions');
const Leagues = require('../models/leagues');

router.get('/competition/:competitionId', async function (req, res) {
  const competitionId = parseInt(req.params.competitionId);
  const data = await competitionsController.getCompetitionData(competitionId);
  res.json(data);
});

router.get('/competition-players/:competitionId', async function (req, res) {
  const competitionId = parseInt(req.params.competitionId);
  const data = await competitionsController.getCompetitionPlayers(
    competitionId,
  );
  res.json(data);
});

router.get('/allCompetitions/:startIndex/:endIndex', async function (req, res) {
  const startIndex = parseInt(req.params.startIndex);
  const endIndex = parseInt(req.params.endIndex);
  if (!Number.isInteger(startIndex) || !Number.isInteger(endIndex))
    res.json({ error: 'There was a problem loading data' });
  const data = await competitionsController.getAllCompetitions({
    startIndex,
    endIndex,
  });

  res.json(data);
});

router.get('/allWkCompetitions', async function (req, res) {
  const data = await WkCompetitions.find();

  res.json(data);
});

router.get('/allLeagues', async function (req, res) {
  const data = await Leagues.find(
    {},
    { leagueStats: 0, competitionsStats: 0, matches: 0 },
  );

  res.json(data);
});

module.exports = router;
