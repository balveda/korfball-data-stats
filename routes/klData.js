const express = require("express");
const router = express.Router();

const klDataController = require("../controllers/klData");

router.get(
  "/kl-competition-divisions/:competitionId",
  async function (req, res) {
    const competitionId = parseInt(req.params.competitionId, 10);
    const data = await klDataController.getKlCompetitionDivisions(
      competitionId
    );
    res.json(data);
  }
);

router.get("/kl-competition-players/:competitionId", async function (req, res) {
  const competitionId = parseInt(req.params.competitionId, 10);
  const data = await klDataController.getKlCompetitionPlayers(competitionId);
  res.json(data);
});

module.exports = router;
