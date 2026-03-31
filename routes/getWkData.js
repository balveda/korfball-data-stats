const express = require('express');
const router = express.Router();

const { getTeamDivisions } = require('../controllers/wkGetData');
const { importWkApiMatch } = require('../controllers/importApiData');
const WkLinkedPlayers = require('../models/wk/wkLinkedPlayers');

router.get('/get-team-divisions/:teamId', async function (req, res) {
  try {
    const teamId = parseInt(req.params.teamId, 10);
    const data = await getTeamDivisions({ teamId });
    res.json(data);
  } catch (err) {
    res.json({ error: err });
  }
});

router.post('/import-api-match', async function (req, res) {
  try {
    const matchId = parseInt(req.body.matchId, 10);
    const competitionId = parseInt(req.body.competitionId, 10);
    const seniorInternationalMatch = req.body.seniorInternationalMatch;
    if (Number.isInteger(matchId) && Number.isInteger(competitionId)) {
      const data = await importWkApiMatch({
        matchId,
        competitionId,
        seniorInternationalMatch,
      });
      res.json(data);
    } else {
      throw new Error(`MatchId or CompetitionId is not valid`);
    }
  } catch (err) {
    console.error(err);
    res.json({ error: err });
  }
});

router.get('/get-linked-players', async function (req, res) {
  try {
    const data = await WkLinkedPlayers.find();
    res.json(data);
  } catch (err) {
    res.json({ error: err });
  }
});

module.exports = router;
