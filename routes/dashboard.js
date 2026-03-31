const express = require("express");
const router = express.Router();
const { checkJwt } = require("../authz/check-jwt");

const usersController = require("../controllers/users");

const Matches = require("../models/matches");

const dashboardController = require("../controllers/dashboard");
const matchController = require("../controllers/match");
const wkApiFunctionsController = require("../controllers/wkApiFunctions");
const wkProcessDataController = require("../controllers/wkProcessData");
const importApiDataController = require("../controllers/importApiData");

router.post("/import-wk-competition", async function (req, res) {
  if (!req.body.competitionId) res.json({ error: "need competitionId" });
  const data = await importApiDataController.importWkCompetition(
    req.body.competitionId
  );
  res.json(data);
});

router.get("/getUser", checkJwt, async function (req, res) {
  const authUser = req.auth;
  const dbUser = await usersController.getUserInfo(authUser);
  res.json({ dbUser });
});

router.get("/", checkJwt, async function (req, res) {
  const authUser = req.auth;
  const dbUser = await usersController.getUserInfo(authUser);
  const { capturedMatches, capturedTeams, competitions } =
    await dashboardController.getUserCapturedMatches({ dbUser });
  const { tagMatches, tagTeams } = await dashboardController.getUserTagMatches({
    dbUser,
  });
  res.json({
    competitions,
    capturedMatches,
    capturedTeams,
    dbUser,
    tagMatches,
    tagTeams,
  });
});

router.get(
  "/wkMatchesAvailableToCapture/:wkCompetitionId",
  async function (req, res) {
    const data = await dashboardController.getCaptureCompetitionWkData(
      parseInt(req.params.wkCompetitionId)
    );
    res.json({ data });
  }
);

router.get("/admin", checkJwt, async function (req, res) {
  const authUser = req.auth;
  const dbUser = await usersController.getUserInfo(authUser);
  if (dbUser && dbUser.role !== "admin") {
    res.json({ unauthorised: true });
  } else {
    const data = await dashboardController.getAdminData();
    res.json(data);
  }
});

router.get("/manageCompetitions", checkJwt, async function (req, res) {
  const authUser = req.auth;
  const dbUser = await usersController.getUserInfo(authUser);
  if (dbUser && dbUser.role !== "admin") {
    res.json({ unauthorised: true });
  } else {
    const data = await dashboardController.getManageCompetitionsData();
    res.json(data);
  }
});

router.get("/newCompetitions", checkJwt, async function (req, res) {
  const authUser = req.auth;
  const dbUser = await usersController.getUserInfo(authUser);
  if (dbUser && dbUser.role !== "admin") {
    res.json({ unauthorised: true });
  } else {
    const data = await dashboardController.getNewCompetitionsData();
    res.json(data);
  }
});

router.post("/checkUsername", checkJwt, async function (req, res) {
  const unique = await usersController.checkUsernameUnique(
    req.body.newUsername
  );
  res.json({ unique });
});

// this looks suspect and out of use
router.put("/saveNewUsername", checkJwt, async function (req, res) {
  const accountId = req.auth.sub;
  if (req.body.accountId !== accountId) {
    res.json({ error: "Problem saving" });
  }
  const saveResult = await usersController.saveNewUsername({
    newUsername: req.body.newUsername,
    accountId: req.body.accountId,
  });
  if (saveResult) {
    res.json({ saveResult });
  } else {
    res.json({ error: "Problem saving" });
  }
});

router.post("/deleteMatch/:matchId", checkJwt, async function (req, res) {
  try {
    const matchId = req.body.matchId;
    const accountId = req.auth.sub;
    const authUser = req.auth;
    const dbUser = await usersController.getUserInfo(authUser);
    const match = await Matches.findOne({ matchId });
    if (
      match.createdById === accountId ||
      (dbUser && dbUser.role === "admin")
    ) {
      const deleteResult = await matchController.deleteMatchData({
        matchId,
      });
      res.json(deleteResult);
    } else {
      res.json({ error: "You are not authorised to delete this match" });
    }
  } catch (err) {
    res.json({ error: err.message });
  }
});

router.get("/userCapturedMatches", checkJwt, async function (req, res) {
  const accountId = req.auth.sub;
  const data = await dashboardController.getUserCapturedMatches(accountId);
  res.json({ data });
});

router.post("/saveCompetition", checkJwt, async function (req, res) {
  const competition = req.body.competition;
  const data = await dashboardController.saveCompetition(competition);
  res.json(data);
});

router.post("/getApiCompetitions", async function (req, res) {
  const data = await wkApiFunctionsController.getAllCompetitionsFromApi();
  res.json(data);
});

router.get("/processWkMatchData/:numberOfMatches?", async function (req, res) {
  const numberOfMatches = parseInt(req.params.numberOfMatches, 10);
  const processMatchResponse =
    await wkProcessDataController.processEndMatchWkDataIfNeeded(
      numberOfMatches
    );
  res.json({ processMatchResponse });
});

router.get(
  "/get-admin-competition/:competitionId",
  checkJwt,
  async function (req, res) {
    const authUser = req.auth;
    const dbUser = await usersController.getUserInfo(authUser);
    if (dbUser && dbUser.role !== "admin") {
      res.json({ unauthorised: true });
    } else {
      const competitionId = parseInt(req.params.competitionId, 10);
      const data = await dashboardController.getAdminCompetition(competitionId);
      data.dbUser = dbUser;
      res.json(data);
    }
  }
);

module.exports = router;
