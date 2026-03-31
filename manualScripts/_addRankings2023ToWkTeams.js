const { LOCAL_MONGO_URI } = require("../manualScripts/connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);

const WkTeams = require("../models/wk/wkTeams");

const rankings2023 = [
  {
    ranking2023: 1,
    teamName: "Netherlands",
  },
  {
    ranking2023: 2,
    teamName: "Belgium",
  },
  {
    ranking2023: 3,
    teamName: "Chinese Taipei",
  },
  {
    ranking2023: 4,
    teamName: "Germany",
  },
  {
    ranking2023: 5,
    teamName: "China",
  },
  {
    ranking2023: 6,
    teamName: "Portugal",
  },
  {
    ranking2023: 7,
    teamName: "Suriname",
  },
  {
    ranking2023: 8,
    teamName: "Czech Republic",
  },
  {
    ranking2023: 9,
    teamName: "Catalonia",
  },
  {
    ranking2023: 10,
    teamName: "England",
  },
  {
    ranking2023: 11,
    teamName: "Hungary",
  },
  {
    ranking2023: 12,
    teamName: "Poland",
  },
  {
    ranking2023: 13,
    teamName: "New Zealand",
  },
  {
    ranking2023: 14,
    teamName: "Australia",
  },
  {
    ranking2023: 15,
    teamName: "Hong Kong China",
  },
  {
    ranking2023: 16,
    teamName: "Slovakia",
  },
  {
    ranking2023: 17,
    teamName: "Morocco",
  },
  {
    ranking2023: 18,
    teamName: "Ireland",
  },
  {
    ranking2023: 19,
    teamName: "Japan",
  },
  {
    ranking2023: 20,
    teamName: "Brazil",
  },
  {
    ranking2023: 21,
    teamName: "Zimbabwe",
  },
  {
    ranking2023: 22,
    teamName: "Türkiye",
  },
  {
    ranking2023: 23,
    teamName: "India",
  },
  {
    ranking2023: 24,
    teamName: "South Africa",
  },
  {
    ranking2023: 25,
    teamName: "France",
  },
  {
    ranking2023: 26,
    teamName: "Ivory Coast",
  },
  {
    ranking2023: 27,
    teamName: "Thailand",
  },
  {
    ranking2023: 28,
    teamName: "Malaysia",
  },
  {
    ranking2023: 29,
    teamName: "Switzerland",
  },
  {
    ranking2023: 30,
    teamName: "Wales",
  },
  {
    ranking2023: 31,
    teamName: "Serbia",
  },
  {
    ranking2023: 32,
    teamName: "Argentina",
  },
  {
    ranking2023: 33,
    teamName: "Scotland",
  },
  {
    ranking2023: 34,
    teamName: "Greece",
  },
  {
    ranking2023: 35,
    teamName: "Indonesia",
  },
  {
    ranking2023: 36,
    teamName: "Ghana",
  },
  {
    ranking2023: 36,
    teamName: "Zambia",
  },
  {
    ranking2023: 38,
    teamName: "Philippines",
  },
  {
    ranking2023: 39,
    teamName: "Ukraine",
  },
  {
    ranking2023: 40,
    teamName: "Armenia",
  },
  {
    ranking2023: 41,
    teamName: "USA",
  },
  {
    ranking2023: 42,
    teamName: "Singapore",
  },
  {
    ranking2023: 43,
    teamName: "Sri Lanka",
  },
  {
    ranking2023: 44,
    teamName: "Sweden",
  },
  {
    ranking2023: 45,
    teamName: "Macau China",
  },
  {
    ranking2023: 46,
    teamName: "Dominican Republic",
  },
  {
    ranking2023: 47,
    teamName: "Colombia",
  },
  {
    ranking2023: 48,
    teamName: "Aruba",
  },
  {
    ranking2023: 48,
    teamName: "Bosnia & Herzegovina",
  },
  {
    ranking2023: 48,
    teamName: "Botswana",
  },
  {
    ranking2023: 48,
    teamName: "Bulgaria",
  },
  {
    ranking2023: 48,
    teamName: "Cameroon",
  },
  {
    ranking2023: 48,
    teamName: "Canada",
  },
  {
    ranking2023: 48,
    teamName: "Costa Rica",
  },
  {
    ranking2023: 48,
    teamName: "Croatia",
  },
  {
    ranking2023: 48,
    teamName: "Curacao",
  },
  {
    ranking2023: 48,
    teamName: "Cyprus",
  },
  {
    ranking2023: 48,
    teamName: "Finland",
  },
  {
    ranking2023: 48,
    teamName: "Georgia",
  },
  {
    ranking2023: 48,
    teamName: "Italy",
  },
  {
    ranking2023: 48,
    teamName: "Korea",
  },
  {
    ranking2023: 48,
    teamName: "Luxembourg",
  },
  {
    ranking2023: 48,
    teamName: "Malawi",
  },
  {
    ranking2023: 48,
    teamName: "Nepal",
  },
  {
    ranking2023: 48,
    teamName: "Pakistan",
  },
  {
    ranking2023: 48,
    teamName: "Romania",
  },
  {
    ranking2023: 48,
    teamName: "Russia",
  },
  {
    ranking2023: 68,
    teamName: "Kenya",
  },
  {
    ranking2023: 69,
    teamName: "Peru",
  },
];

(async function example() {
  try {
    console.info("started");
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const foundTeamNames = [];
      const wkTeams = await WkTeams.find({
        leagueId: "wk",
        seniorInternationalTeam: true,
      });
      for (const team of wkTeams) {
        const rankingObject = rankings2023.find(
          (r) => r.teamName === team.teamName
        );
        if (rankingObject) {
          foundTeamNames.push(team.teamName);

          team.ranking2023 = rankingObject.ranking2023;
          await team.save();
        }
      }
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();
