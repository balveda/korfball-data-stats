/* eslint-disable no-unused-vars */
const { LOCAL_MONGO_URI } = require("../manualScripts/connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
const UniquePlayers = require("../models/uniquePlayers");
const Competitions = require("../models/competitions");
const WkMatchPlayers = require("../models/wk/wkMatchPlayers");
const WkMatches = require("../models/wk/wkMatches");
const WkCompetitions = require("../models/wk/wkCompetitions");
const WkActions = require("../models/wk/wkActions");
const WkTeams = require("../models/wk/wkTeams");
const WkPlayers = require("../models/wk/wkPlayers");
const Matches = require("../models/matches");
const Actions = require("../models/actions");

const flagColours = require("./data/flagColours");

const makeUnique = (colors) => {};

const convertedCode = (color) => {
  const hex = color.replace("#", "");
  if (color.length === hex.length || hex.length !== 3) return color;
  return `#${hex
    .split("")
    .map((h) => `${h}${h}`)
    .join("")}`;
};

const getAllTeamColours = async ({ team }) => {
  const matches = await WkMatches.find({
    $or: [{ homeTeamId: team.teamId }, { awayTeamId: team.teamId }],
  });

  const colours = [];
  matches.forEach((match) => {
    if (match.homeTeamId === team.teamId) {
      if (
        match.home_shirt &&
        !colours.includes(match.home_shirt.toLowerCase().trim())
      ) {
        colours.push(match.home_shirt.toLowerCase().trim());
      }
      if (
        match.home_shirt &&
        !colours.includes(match.home_short?.toLowerCase().trim())
      ) {
        colours.push(match.home_short?.toLowerCase().trim());
      }
    } else {
      if (
        match.away_shirt &&
        !colours.includes(match.away_shirt.toLowerCase().trim())
      ) {
        colours.push(match.away_shirt.toLowerCase().trim());
      }
      if (
        match.away_shirt &&
        !colours.includes(match.away_short?.toLowerCase().trim())
      ) {
        colours.push(match.away_short.toLowerCase().trim());
      }
    }
  });
  return colours;
};

(async function example() {
  try {
    console.info("started");
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const teams = await WkTeams.find({ seniorInternationalTeam: true });
      const noGot = [];
      for (const team of teams) {
        const colors = flagColours.find((c) => c.name === team.teamName);
        const teamColours = await getAllTeamColours({ team });
        console.log(teamColours);
        if (colors) {
          console.log(
            team.teamName,
            colors.colors.map((c) => convertedCode(c))
          );
        } else {
          noGot.push(team.teamName);
        }
      }
      // console.log(noGot);
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();
