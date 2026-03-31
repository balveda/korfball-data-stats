const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const dotenv = require("dotenv");
const router = require("./router");
const fs = require("fs");
const mongoose = require("mongoose");
const path = require("path");
dotenv.config();

const db =
  process.env.MONGOLAB_URI || "mongodb://127.0.0.1:27017/newKorfballData";
let accessLogStream;

if (process.env.NODE_ENV === "dev") {
  accessLogStream = fs.createWriteStream(path.join(__dirname, "access.log"), {
    flags: "a",
  });
}

const app = express();
app.use(cors());
if (accessLogStream) {
  app.use(morgan(":url", { stream: accessLogStream }));
}
app.use(express.json());
app.use(router);

if (process.env.NODE_ENV === "production") {
  app.use(express.static("build"));
  app.get("*", (req, res) => res.sendFile(path.resolve("build", "index.html")));
}

if (process.env.NODE_ENV === "dev") {
  app.use(express.static("public"));
  app.get("*", (req, res) =>
    res.sendFile(path.resolve("public", "index.html"))
  );
}

const port = process.env.PORT || 5000;

mongoose.set("strictQuery", true);
mongoose
  .connect(db, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.info(`listening on port ${port}`);
    app.listen(port);
  })
  .catch((err) => console.error(err));

module.exports = app;
