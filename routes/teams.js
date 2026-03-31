const express = require("express");
const router = express.Router();

const teamsController = require("../controllers/teams");
const wkGetWkDataController = require("../controllers/wkGetData");

router.get("/allTaggedTeams", async function (req, res) {
  const data = await teamsController.getAllTeams();
  res.json(data);
});

router.get("/get-all-wk-teams", async function (req, res) {
  const data = await wkGetWkDataController.getAllWkTeams();
  res.json(data);
});

router.get("/getTeamDataFromTeamUrl/:teamUrl", async function (req, res) {
  const data = await teamsController.getTeamDataFromTeamUrl(req.params.teamUrl);
  res.json(data);
});

router.get("/getTeamData/:wkTeamId/:competitionId?", async function (req, res) {
  const data = await teamsController.getTeamData(
    parseInt(req.params.wkTeamId, 10),
    parseInt(req.params.competitionId, 10)
  );
  res.json(data);
});

router.get("/getTeamExplorerData", async function (req, res) {
  const data = await teamsController.getTeamsExplorerData();
  res.json(data);
});

router.get("/getPlaylistDataAttack/:wkTeamId", async function (req, res) {
  const data = await teamsController.getTeamPlaylistData({
    wkTeamId: parseInt(req.params.wkTeamId, 10),
  });
  res.json(data);
});

router.get("/getPlaylistDataDefence/:wkTeamId", async function (req, res) {
  const data = await teamsController.getTeamPlaylistData({
    wkTeamId: parseInt(req.params.wkTeamId, 10),
    returnDefenceActions: true,
  });
  res.json(data);
});

router.get(
  "/getWkTeamData/:teamUrl/:competitionId?",
  async function (req, res) {
    const data = await teamsController.getWkTeamData({
      teamUrl: req.params.teamUrl,
      competitionId: parseInt(req.params.competitionId, 10),
    });
    if (data.error) {
      res.json({ error: data.error });
    } else {
      res.json(data);
    }
  }
);

module.exports = router;
