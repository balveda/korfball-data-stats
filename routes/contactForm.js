const express = require("express");
const router = express.Router();
const Messages = require("../models/contactMessages");

router.put("/submit", async function (req, res) {
  const message = new Messages(req.body);
  message.dateSent = new Date();
  message.save(function (err) {
    if (err) return res.json({ saved: false });
    res.json({ saved: true });
  });
});

router.get("/test", async function (req, res) {
  res.json({ test: "good" });
});

module.exports = router;
