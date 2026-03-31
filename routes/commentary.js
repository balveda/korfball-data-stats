const express = require("express");
const router = express.Router();
const { checkJwt } = require("../authz/check-jwt");

const usersController = require("../controllers/users");
const commentaryController = require("../controllers/commentary");
const importApiDataController = require("../controllers/importApiData");

router.get("/getCommentaryMatches", checkJwt, async function (req, res) {
  const authUser = req.auth;
  const dbUser = await usersController.getUserInfo(authUser);
  const { teams, matches } = await commentaryController.getCommentaryMatches({
    dbUser,
  });
  res.json({
    teams,
    matches,
  });
});

router.post("/getCommentaryMatchesPublic", async function (req, res) {
  const { localMatchIds } = req.body;
  const { teams, matches } =
    await commentaryController.getCommentaryMatchesPublic({ localMatchIds });
  res.json({
    teams,
    matches,
  });
});

router.get(
  "/getCommentaryBaseTeamsForCompetition/:competitionName",
  async function (req, res) {
    const competitionName = req.params.competitionName;
    const teams = await commentaryController.getCompetitionCommentaryTeams(
      competitionName
    );
    res.json({
      teams,
    });
  }
);

router.post(
  "/createCommentaryMatchFromPasteData",
  checkJwt,
  async function (req, res) {
    const { match, players, teams } = req.body;
    const authUser = req.auth;
    const dbUser = await usersController.getUserInfo(authUser);
    const matchId =
      await commentaryController.createCommentaryMatchFromPasteData({
        match,
        players,
        teams,
        dbUser,
      });

    res.json({ matchId });
  }
);

router.post(
  "/createCommentaryMatchFromPasteDataPublic",
  async function (req, res) {
    const { match, players, teams } = req.body;
    const matchId =
      await commentaryController.createCommentaryMatchFromPasteData({
        match,
        players,
        teams,
      });
    res.json({ matchId });
  }
);

router.post(
  "/createCommentaryMatchForCompetition",
  checkJwt,
  async function (req, res) {
    const authUser = req.auth;
    const { teams } = req.body;
    const dbUser = await usersController.getUserInfo(authUser);
    const matchId = await commentaryController.createCommentaryMatchKL2024({
      teams,
      dbUser,
    });
    res.json({ matchId });
  }
);

router.post(
  "/cloneCommentaryMatch/:matchId",
  checkJwt,
  async function (req, res) {
    const authUser = req.auth;
    const matchId = req.params.matchId;
    const dbUser = await usersController.getUserInfo(authUser);
    const newMatchId = await commentaryController.cloneCommentaryMatch({
      matchId,
      dbUser,
    });
    res.json({ matchId: newMatchId });
  }
);

router.post(
  "/deleteCommentaryMatch/:matchId",
  checkJwt,
  async function (req, res) {
    const authUser = req.auth;
    const matchId = req.params.matchId;
    const dbUser = await usersController.getUserInfo(authUser);
    const deletedMatchId = await commentaryController.deleteCommentaryMatch({
      matchId,
      dbUser,
    });
    res.json({ matchId: deletedMatchId });
  }
);

router.post("/saveCommentaryTeam", async function (req, res) {
  const team = req.body.team;
  const saved = await commentaryController.saveCommentaryTeam(team);
  res.json(saved);
});

router.post("/saveMatch", async function (req, res) {
  const match = req.body.match;
  const saved = await commentaryController.saveCommentaryMatch(match);
  res.json(saved);
});

router.post("/savePlayer", async function (req, res) {
  const player = req.body.player;
  const saved = await commentaryController.saveCommentaryPlayer(player);
  res.json(saved);
});

router.delete("/deletePlayer", async function (req, res) {
  const playerId = req.body.playerId;
  const saved = await commentaryController.deleteCommentaryPlayer(playerId);
  res.json(saved);
});
// not in use until i reestable manual commentary match
router.get("/get-manual-match/:matchId", async function (req, res) {
  const data = await commentaryController.getManualCommentaryMatch({
    matchId: req.params.matchId,
  });
  res.json(data);
});

router.get("/wkMatchCommentaryData/:matchId", async function (req, res) {
  const matchId = parseInt(req.params.matchId, 10);
  const data = Number.isInteger(matchId)
    ? await commentaryController.getWkCommentaryDashboard({
        matchId,
      })
    : null;
  res.json(data);
});

router.get("/get-commentary-match/:matchId", async function (req, res) {
  try {
    const matchId = parseInt(req.params.matchId, 10);
    if (matchId && Number.isInteger(parseInt(matchId, 10))) {
      const data = await importApiDataController.importWkApiMatch({
        matchId,
      });
      if (data.error) {
        throw new Error(data.error);
      }
      res.json(data);
    } else {
      throw new Error("problem with matchId");
    }
  } catch (err) {
    res.json({ error: err.message });
  }
});

module.exports = router;
