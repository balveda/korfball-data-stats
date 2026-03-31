const express = require("express");
const router = express.Router();
const { checkJwt } = require("../authz/check-jwt");

const dashboardController = require("../controllers/dashboard");
const playersController = require("../controllers/players");

const captureNewMatchController = require("../controllers/captureNewMatch");
router.get("/teamMatches/:teamId", async function (req, res) {
  const teamId = parseInt(req.params.teamId);
  const data = await captureNewMatchController.getCaptureTeamMatchesWkData(
    teamId
  );
  res.json(data);
});

router.get("/competitions", async function (req, res) {
  const { competitions, wkTeams } =
    await dashboardController.getCaptureCompetitions();
  res.json({ competitions, wkTeams });
});

router.get("/availableToCaptureStats", async function (req, res) {
  const competitions =
    await dashboardController.getAvailableToCaptureMatchesByCompetition();
  res.json({
    competitions,
  });
});

router.get(
  "/captureCompetition/:competitionId",
  checkJwt,
  async function (req, res) {
    const competitionId = parseInt(req.params.competitionId);
    const accountId = req.auth.sub;
    const data = await dashboardController.getCaptureCompetitionWkData(
      competitionId,
      accountId
    );
    res.json(data);
  }
);
router.post("/wk/:matchId", checkJwt, async function (req, res) {
  const { wkMatchId } = req.body;
  const accountId = req.auth.sub;
  const { matchId } = await captureNewMatchController.createMatchFromWK({
    matchId: wkMatchId,
    accountId,
  });
  res.json({ matchId });
});

router.get("/getTeamPlayers/:teamId", async function (req, res) {
  const teamId = parseInt(req.params.teamId);
  const data = await playersController.getTeamPlayers(teamId);
  res.json(data);
});

router.get("/captureCompetition/:competitionId", async function (req, res) {
  const competitionId = parseInt(req.params.competitionId);
  const data = await dashboardController.getCaptureCompetitionWkData(
    competitionId
  );
  res.json(data);
});

router.post("/createWkDataFromPasteData", checkJwt, async function (req, res) {
  const { match, players, teams, competition } = req.body;
  /// change to
  // create wkMatchPlayers, wkMatch
  // and then createMatchFromWk
  const matchId = await captureNewMatchController.createWkDataFromPasteData({
    match,
    players,
    teams,
    competition,
  });

  res.json({ wkMatchId: matchId });
});

router.post("/manual", async function (req, res) {
  const { match, players, teams } = req.body;
  const accountId = req.auth.sub;
  /// change to
  // create wkMatchPlayers, wkMatch, create WkTeams if required
  // and then createMatchFromWk
  const matchId = await captureNewMatchController.createManualMatch({
    match,
    players,
    teams,
  });

  const data = await captureNewMatchController.createMatchFromWK(
    matchId,
    accountId
  );
  res.json({ data });
});

router.post("/cloneMatch/:matchId", checkJwt, async function (req, res) {
  const accountId = req.auth.sub;
  const matchId = req.body.matchId;
  const result = await captureNewMatchController.cloneMatch({
    matchId,
    accountId,
  });
  res.json(result);
});

module.exports = router;
