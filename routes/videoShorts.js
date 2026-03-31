const express = require("express");
const router = express.Router();

const videoShortsController = require("../controllers/videoShorts");

router.post("/create", async function (req, res) {
  const saveResult = await videoShortsController.createVideoShort({
    actions: req.body.actions,
    players: req.body.players,
    settings: req.body.settings,
    teams: req.body.teams,
    matches: req.body.matches,
    competitions: req.body.competitions,
  });
  res.json(saveResult);
});

router.post("/saveVideoAction", async function (req, res) {
  const saveResult = await videoShortsController.saveVideoAction({
    action: req.body.action,
  });
  res.json(saveResult);
});

router.get("/getVideoShort/:videoShortId", async function (req, res) {
  const data = await videoShortsController.getVideoShort({
    videoShortId: req.params.videoShortId,
  });
  res.json({ data });
});

module.exports = router;
