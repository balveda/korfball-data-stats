const express = require("express");
const router = express.Router();
const saveMatchDataController = require("../controllers/saveMatchData");

const {
  newProcessDataAfterMatchComplete,
} = require("../controllers/newProcessDataAfterMatchComplete");

router.post("/set-match-play-golden-goal", async function (req, res) {
  const { matchId, playGoldenGoal } = req.body;
  const saveResult = await saveMatchDataController.setMatchPlayGoldenGoal({
    matchId,
    playGoldenGoal,
  });
  res.json(saveResult);
});

router.post("/set-match-has-match-image", async function (req, res) {
  const { matchId, hasMatchImage } = req.body;
  const saveResult = await saveMatchDataController.setMatchHasMatchImage({
    matchId,
    hasMatchImage,
  });
  res.json(saveResult);
});

router.post("/process-data-after-match-complete", async function (req, res) {
  const { matchId } = req.body;
  const saveResult = await newProcessDataAfterMatchComplete({ matchId });
  res.json(saveResult);
});

router.post("/saveAction", async function (req, res) {
  const action = req.body;
  const saveResult = await saveMatchDataController.saveAction(action);
  res.json(saveResult);
});

router.post("/saveMatch", async function (req, res) {
  const saveResult = await saveMatchDataController.saveMatch(req.body);
  res.json({ saveResult });
});

router.post("/saveTeam", async function (req, res) {
  const saveResult = await saveMatchDataController.saveTeam(req.body);
  res.json({ saveResult });
});

router.post("/saveWkTeam", async function (req, res) {
  const saveResult = await saveMatchDataController.saveWkTeam(req.body);
  res.json({ saveResult });
});

router.post("/savePlayer", async function (req, res) {
  const saveResult = await saveMatchDataController.savePlayer(req.body);
  res.json({ saveResult });
});

router.post("/savePlayers", async function (req, res) {
  const saveResult = await saveMatchDataController.savePlayers(req.body);
  res.json({ saveResult });
});

router.post("/overwritePlayers", async function (req, res) {
  const saveResult = await saveMatchDataController.overwritePlayers(req.body);
  res.json({ saveResult });
});

router.post("/deleteAction", async function (req, res) {
  const actionId = req.body.actionId;
  const saveResult = await saveMatchDataController.deleteAction(actionId);
  res.json(saveResult);
});

router.post("/saveCurrentConfig", async function (req, res) {
  const inputsConfig = req.body.inputsConfig;
  const matchId = req.body.matchId;
  const saved = await saveMatchDataController.saveMatchInputsConfig(
    matchId,
    inputsConfig
  );

  res.json({ saved });
});

router.post("/saveTeamEnds", async function (req, res) {
  const saveObject = req.body;
  const saved = await saveMatchDataController.saveTeamEnds(saveObject);
  res.json({ saved });
});

router.post("/saveStartTeam", async function (req, res) {
  const saveObject = req.body;
  const saved = await saveMatchDataController.saveStartTeam(saveObject);
  res.json({ saved });
});

router.post("/deleteMatch", async function (req, res) {
  const matchId = req.body.matchId;
  const saved = await saveMatchDataController.deleteMatch(matchId);
  res.json({ saved });
});

module.exports = router;
