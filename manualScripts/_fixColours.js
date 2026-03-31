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

const { getMatchColoursFromTeams } = require("../controllers/wkProcessData");

const textColours = {
  aliceblue: "#f0f8ff",
  antiquewhite: "#faebd7",
  aqua: "#00ffff",
  aquamarine: "#7fffd4",
  azure: "#f0ffff",
  beige: "#f5f5dc",
  bisque: "#ffe4c4",
  black: "#000000",
  blanchedalmond: "#ffebcd",
  blue: "#0000ff",
  blueviolet: "#8a2be2",
  brown: "#a52a2a",
  burlywood: "#deb887",
  cadetblue: "#5f9ea0",
  chartreuse: "#7fff00",
  chocolate: "#d2691e",
  coral: "#ff7f50",
  cornflowerblue: "#6495ed",
  cornsilk: "#fff8dc",
  crimson: "#dc143c",
  cyan: "#00ffff",
  darkblue: "#00008b",
  darkcyan: "#008b8b",
  darkgoldenrod: "#b8860b",
  darkgray: "#a9a9a9",
  darkgreen: "#006400",
  darkgrey: "#a9a9a9",
  darkkhaki: "#bdb76b",
  darkmagenta: "#8b008b",
  darkolivegreen: "#556b2f",
  darkorange: "#ff8c00",
  darkorchid: "#9932cc",
  darkred: "#8b0000",
  darksalmon: "#e9967a",
  darkseagreen: "#8fbc8f",
  darkslateblue: "#483d8b",
  darkslategray: "#2f4f4f",
  darkslategrey: "#2f4f4f",
  darkturquoise: "#00ced1",
  darkviolet: "#9400d3",
  deeppink: "#ff1493",
  deepskyblue: "#00bfff",
  dimgray: "#696969",
  dimgrey: "#696969",
  dodgerblue: "#1e90ff",
  firebrick: "#b22222",
  floralwhite: "#fffaf0",
  forestgreen: "#228b22",
  fuchsia: "#ff00ff",
  gainsboro: "#dcdcdc",
  ghostwhite: "#f8f8ff",
  goldenrod: "#daa520",
  gold: "#ffd700",
  gray: "#808080",
  green: "#008000",
  greenyellow: "#adff2f",
  grey: "#808080",
  honeydew: "#f0fff0",
  hotpink: "#ff69b4",
  indianred: "#cd5c5c",
  indigo: "#4b0082",
  ivory: "#fffff0",
  khaki: "#f0e68c",
  lavenderblush: "#fff0f5",
  lavender: "#e6e6fa",
  lawngreen: "#7cfc00",
  lemonchiffon: "#fffacd",
  lightblue: "#add8e6",
  lightcoral: "#f08080",
  lightcyan: "#e0ffff",
  lightgoldenrodyellow: "#fafad2",
  lightgray: "#d3d3d3",
  lightgreen: "#90ee90",
  lightgrey: "#d3d3d3",
  lightpink: "#ffb6c1",
  lightsalmon: "#ffa07a",
  lightseagreen: "#20b2aa",
  lightskyblue: "#87cefa",
  lightslategray: "#778899",
  lightslategrey: "#778899",
  lightsteelblue: "#b0c4de",
  lightyellow: "#ffffe0",
  lime: "#00ff00",
  limegreen: "#32cd32",
  linen: "#faf0e6",
  magenta: "#ff00ff",
  maroon: "#800000",
  mediumaquamarine: "#66cdaa",
  mediumblue: "#0000cd",
  mediumorchid: "#ba55d3",
  mediumpurple: "#9370db",
  mediumseagreen: "#3cb371",
  mediumslateblue: "#7b68ee",
  mediumspringgreen: "#00fa9a",
  mediumturquoise: "#48d1cc",
  mediumvioletred: "#c71585",
  midnightblue: "#191970",
  mintcream: "#f5fffa",
  mistyrose: "#ffe4e1",
  moccasin: "#ffe4b5",
  navajowhite: "#ffdead",
  navy: "#000080",
  oldlace: "#fdf5e6",
  olive: "#808000",
  olivedrab: "#6b8e23",
  orange: "#ffa500",
  orangered: "#ff4500",
  orchid: "#da70d6",
  palegoldenrod: "#eee8aa",
  palegreen: "#98fb98",
  paleturquoise: "#afeeee",
  palevioletred: "#db7093",
  papayawhip: "#ffefd5",
  peachpuff: "#ffdab9",
  peru: "#cd853f",
  pink: "#ffc0cb",
  plum: "#dda0dd",
  powderblue: "#b0e0e6",
  purple: "#800080",
  rebeccapurple: "#663399",
  red: "#ff0000",
  rosybrown: "#bc8f8f",
  royalblue: "#4169e1",
  saddlebrown: "#8b4513",
  salmon: "#fa8072",
  sandybrown: "#f4a460",
  seagreen: "#2e8b57",
  seashell: "#fff5ee",
  sienna: "#a0522d",
  silver: "#c0c0c0",
  skyblue: "#87ceeb",
  slateblue: "#6a5acd",
  slategray: "#708090",
  slategrey: "#708090",
  snow: "#fffafa",
  springgreen: "#00ff7f",
  steelblue: "#4682b4",
  tan: "#d2b48c",
  teal: "#008080",
  thistle: "#d8bfd8",
  tomato: "#ff6347",
  turquoise: "#40e0d0",
  violet: "#ee82ee",
  wheat: "#f5deb3",
  white: "#ffffff",
  whitesmoke: "#f5f5f5",
  yellow: "#ffff00",
  yellowgreen: "#9acd32",
};

const flagColours = require("./data/flagColours");

const makeUnique = (colors) => {
  const c = [];
  colors.forEach((color) => {
    if (!c.includes(color.toLowerCase())) {
      c.push(color.toLowerCase());
    }
  });
  return c;
};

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
  return colours
    .map((colour) => {
      switch (colour) {
        case "white(green/red stripes)":
          return "green";
        case "wihite":
          return "white";
      }

      return colour;
    })
    .filter((c) => {
      return c && !c.includes("/") && !c.includes(" ");
    });
};

function customSort(arr) {
  // Define a custom sorting function
  function compareWords(a, b) {
    // Check if a or b is "white" or "black"
    if (a === "white" || a === "black" || a === "#ffffff" || a === "#000000") {
      return 1; // "white" and "black" should be placed at the end
    } else if (
      b === "white" ||
      b === "black" ||
      b === "#ffffff" ||
      b === "#000000"
    ) {
      return -1; // "white" and "black" should be placed at the end
    } else {
      // If neither is "white" or "black", perform regular alphabetical sorting
      return -1 * a.localeCompare(b);
    }
  }

  // Use the custom sorting function to sort the array
  arr.sort(compareWords);

  return arr;
}

function pickTextColorBasedOnBgColorAdvanced(bgColor, lightColor, darkColor) {
  var color = bgColor.charAt(0) === "#" ? bgColor.substring(1, 7) : bgColor;
  var r = parseInt(color.substring(0, 2), 16); // hexToR
  var g = parseInt(color.substring(2, 4), 16); // hexToG
  var b = parseInt(color.substring(4, 6), 16); // hexToB
  var uicolors = [r / 255, g / 255, b / 255];
  var c = uicolors.map((col) => {
    if (col <= 0.03928) {
      return col / 12.92;
    }
    return Math.pow((col + 0.055) / 1.055, 2.4);
  });
  var L = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  return L > 0.179 ? darkColor : lightColor;
}

(async function example() {
  try {
    console.info("started");
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const teams = await WkTeams.find({ leagueId: "wk" });
      for (const team of teams) {
        const flagObject = flagColours.find((c) => c.name === team.teamName);
        const colors = flagObject
          ? flagObject.colors
              .map((c) => {
                switch (c) {
                  case "#ffffff":
                    return "white";
                  case "#000000":
                    return "black";
                  default:
                    return c;
                }
              })
              .map((c) => convertedCode(c))
          : [];
        const teamColours = await getAllTeamColours({ team });
        const colours = makeUnique([
          ...customSort(teamColours),
          ...colors,
        ]).slice(0, 6);
        team.previousColours = customSort(colours);
        if (team.previousColours.length < 3) {
          const seniorTeam = teams.find(
            (t) =>
              t.seniorInternationalTeam && t.countryFlag === team.countryFlag
          );
          if (seniorTeam) {
            team.previousColours = makeUnique(
              customSort([
                ...team.previousColours,
                ...seniorTeam.previousColours,
              ])
            );
          } else {
            team.previousColours = ["yellow", "black"];
          }
        }
        await team.save();
      }
      const matches = await WkMatches.find({ leagueId: "wk" });
      for (const match of matches) {
        const teams = await WkTeams.find({
          $or: [{ teamId: match.homeTeamId }, { teamId: match.awayTeamId }],
        });
        const data = getMatchColoursFromTeams({ teams, match });
        Object.assign(match, data);
        await match.save();
      }
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();
