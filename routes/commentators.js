const express = require("express");
const router = express.Router();

const commentatorsController = require("../controllers/commentators");

router.get("/getAllCommentators", async function (req, res) {
  const data = await commentatorsController.getAllCommentators();
  res.json(data);
});

router.post("/addCommentator", async function (req, res) {
  const commentatorName = req.body.commentatorName;
  const data = await commentatorsController.addCommentator({ commentatorName });
  res.json(data);
});

module.exports = router;
