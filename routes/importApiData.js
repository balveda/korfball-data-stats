const express = require("express");
const router = express.Router();

const {
  getWkApiMatch,
  importWkApiMatch,
  getNewApiCompetitions,
  getNewCompetitionMatchIdsAndDeleteChangedMatches,
  getCompetitionUncompletedMatchIds,
  getCompetitionSummary,
  updateCompetitionSummary,
} = require("../controllers/importApiData");

const {
  getCompetitionMatchesFromApi,
} = require("../controllers/wkApiFunctions");

router.post("/get-api-match", async function (req, res) {
  try {
    const matchId = parseInt(req.body.matchId, 10);
    const competitionId = req.body.competitionId
      ? parseInt(req.body.competitionId, 10)
      : null;
    const seniorInternationalMatch = req.body.seniorInternationalMatch;
    if (Number.isInteger(matchId)) {
      const data = await getWkApiMatch({
        matchId,
        competitionId,
        seniorInternationalMatch,
      });
      res.json(data);
    } else {
      throw new Error(`MatchId or CompetitionId is not valid`);
    }
  } catch (err) {
    res.json({ error: err.message });
  }
});

router.post("/import-api-match", async function (req, res) {
  try {
    const matchId = parseInt(req.body.matchId, 10);
    const competitionId = req.body.competitionId
      ? parseInt(req.body.competitionId, 10)
      : null;
    const seniorInternationalMatch = req.body.seniorInternationalMatch;
    if (Number.isInteger(matchId)) {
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
    res.json({ error: err.message });
  }
});

router.post("/update-competition-summary", async function (req, res) {
  try {
    const competitionId = parseInt(req.body.competitionId, 10);
    if (Number.isInteger(competitionId)) {
      const data = await updateCompetitionSummary({
        competitionId,
      });
      res.json(data);
    } else {
      throw new Error(`MatchId or CompetitionId is not valid`);
    }
  } catch (err) {
    res.json({ error: err.message });
  }
});

router.get(
  "/get-competition-matches-from-api/:competitionId",
  async function (req, res) {
    try {
      const competitionId = parseInt(req.params.competitionId, 10);
      if (Number.isInteger(competitionId)) {
        const data = await getCompetitionMatchesFromApi(competitionId);
        res.json(data);
      } else {
        throw new Error(`CompetitionId is not valid`);
      }
    } catch (err) {
      res.json({ error: err.message });
    }
  }
);

router.get(
  "/get-competition-summary/:competitionId",
  async function (req, res) {
    try {
      const competitionId = parseInt(req.params.competitionId, 10);
      if (Number.isInteger(competitionId)) {
        const data = await getCompetitionSummary({ competitionId });
        res.json(data);
      } else {
        throw new Error(`CompetitionId is not valid`);
      }
    } catch (err) {
      res.json({ error: err.message });
    }
  }
);

router.get("/get-new-competitions", async function (req, res) {
  try {
    const data = await getNewApiCompetitions();
    res.json(data);
  } catch (err) {
    res.json({ error: err.message });
  }
});

router.post(
  "/get-new-competition-matchIds-and-delete-changed",
  async function (req, res) {
    try {
      const competitionId = parseInt(req.body.competitionId, 10);
      if (Number.isInteger(competitionId)) {
        const data = await getNewCompetitionMatchIdsAndDeleteChangedMatches({
          competitionId,
          forceIgnoreDelay: true,
        });
        res.json(data);
      } else {
        throw new Error(`CompetitionId is not valid`);
      }
    } catch (err) {
      res.json({ error: err.message });
    }
  }
);

router.get(
  "/get-competition-uncompleted-matchIds/:competitionId",
  async function (req, res) {
    try {
      const competitionId = parseInt(req.params.competitionId, 10);
      if (Number.isInteger(competitionId)) {
        const data = await getCompetitionUncompletedMatchIds({
          competitionId,
        });
        res.json(data);
      } else {
        throw new Error(`CompetitionId is not valid`);
      }
    } catch (err) {
      res.json({ error: err.message });
    }
  }
);

module.exports = router;
