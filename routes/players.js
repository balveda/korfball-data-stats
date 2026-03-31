const express = require("express");
const router = express.Router();

const playersController = require("../controllers/players");
const wkGetWkDataController = require("../controllers/wkGetData");

router.get("/get-dummy-live-capture-data", async function (req, res) {
  const data = await playersController.getDummyLiveCaptureMatchData();
  res.json(data);
});

router.get("/get-wk-player-data/:playerUrl", async function (req, res) {
  const data = await wkGetWkDataController.getWkPlayerData({
    playerUrl: req.params.playerUrl,
  });
  res.json(data);
});

router.get("/get-wk-team-players/:teamId", async function (req, res) {
  const teamId = parseInt(req.params.teamId);
  const data = await wkGetWkDataController.getWkTeamPlayers({ teamId });
  res.json(data);
});

router.get("/allUniquePlayers", async function (req, res) {
  const data = await playersController.getUniquePlayers();
  res.json(data);
});

router.get("/getPlayerData/:playerUrl", async function (req, res) {
  const data = await playersController.getUniquePlayerData({
    playerUrl: req.params.playerUrl,
  });
  res.json(data);
});

router.get("/getPlaylistData/shots/:playerUrl", async function (req, res) {
  const playerUrl = req.params.playerUrl;
  if (!playerUrl) res.json({ error: "no player url" });
  const data = await playersController.getPlayerPlaylistData({
    playerUrl,
    type: "shots",
  });
  res.json(data);
});

router.get("/getPlaylistData/goals/:playerUrl", async function (req, res) {
  const playerUrl = req.params.playerUrl;
  if (!playerUrl) res.json({ error: "no player url" });
  const data = await playersController.getPlayerPlaylistData({
    playerUrl,
    type: "goals",
  });
  res.json(data);
});

router.get("/allPlayersWithAttacks", async function (req, res) {
  const data = await playersController.getAllPlayersWithAttacks();

  res.json(data);
});

router.get("/competition/:competitionId/:wkTeamId?", async function (req, res) {
  const competitionId = parseInt(req.params.competitionId, 10);
  let wkTeamId;
  if (req.params.wkTeamId) {
    wkTeamId = parseInt(req.params.wkTeamId, 10);
  }
  const data = await playersController.getCompetitionPlayers({
    competitionId,
    wkTeamId,
  });
  res.json(data);
});

module.exports = router;
