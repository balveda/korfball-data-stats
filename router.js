const express = require("express");
const router = express.Router();

const homeRouter = require("./routes/home");
const playersRouter = require("./routes/players");
const teamsRouter = require("./routes/teams");
const matchRouter = require("./routes/match");
const contactFormRouter = require("./routes/contactForm");
const dashboardRouter = require("./routes/dashboard");
const captureNewMatchRouter = require("./routes/captureNewMatch");
const commentaryRouter = require("./routes/commentary");
const matchesRouter = require("./routes/matches");
const competitionsRouter = require("./routes/competitions");
const saveMatchDataRouter = require("./routes/saveMatchData");
const commentatorsRouter = require("./routes/commentators");
const getWkDataRouter = require("./routes/getWkData");
const videoShortsRouter = require("./routes/videoShorts");
const importApiDataRouter = require("./routes/importApiData");
const klDataRouter = require("./routes/klData");

router.use("/api/home", homeRouter);
router.use("/api/players", playersRouter);
router.use("/api/teams", teamsRouter);
router.use("/api/match", matchRouter);
router.use("/api/contactForm", contactFormRouter);
router.use("/api/dashboard", dashboardRouter);
router.use("/api/captureNewMatch", captureNewMatchRouter);
router.use("/api/commentary", commentaryRouter);
router.use("/api/matches", matchesRouter);
router.use("/api/competitions", competitionsRouter);
router.use("/api/saveMatchData", saveMatchDataRouter);
router.use("/api/commentators", commentatorsRouter);
router.use("/api/get-wk-data", getWkDataRouter);
router.use("/api/videoShorts", videoShortsRouter);
router.use("/api/import-wk-api-data", importApiDataRouter);
router.use("/api/kl-data", klDataRouter);

module.exports = router;
