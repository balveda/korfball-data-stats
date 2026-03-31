const mongoose = require("mongoose");

const csv = require("csv-parser");
const fs = require("fs");
const uri = "mongodb://127.0.0.1:27017/newKorfballData";
mongoose.set("strictQuery", true);

const BiographicalData = require("../models/wk/biographicalData");
const WkTeams = require("../models/wk/wkTeams");

const corrections = [
  {
    dataId: "2023/10/15 7:25:36 am CET",
    name: "YA-HUI,CHO",
    newCountry: "",
    newShirtNumber: "3",
  },
  {
    dataId: "2023/10/15 7:25:44 am CET",
    name: "SHU-CHIâ€™CHANG",
    newCountry: "",
    newShirtNumber: "7",
  },
  {
    dataId: "2023/10/05 6:35:45 am CET",
    name: "Qi",
    newCountry: "",
    newShirtNumber: "delete",
  },
  {
    dataId: "2023/10/05 6:37:39 am CET",
    name: "bill bloggs",
    newCountry: "",
    newShirtNumber: "delete",
  },
  {
    dataId: "2023/10/09 1:18:44 am CET",
    name: "Leonardo Martins Bernardino ",
    newCountry: "",
    newShirtNumber: "20",
  },
  {
    dataId: "2023/10/09 5:53:09 am CET",
    name: "Thabang",
    newCountry: "",
    newShirtNumber: "Official 1",
  },
  {
    dataId: "2023/10/09 8:28:35 am CET",
    name: "Remco Verhoeven",
    newCountry: "",
    newShirtNumber: "Official 1",
  },
  {
    dataId: "2023/10/09 9:22:17 am CET",
    name: "Kees Verhoeven ",
    newCountry: "",
    newShirtNumber: "Coach",
  },
  {
    dataId: "2023/10/09 12:19:23 pm CET",
    name: "Jazmyn Mezey",
    newCountry: "",
    newShirtNumber: "32",
  },
  {
    dataId: "2023/10/09 4:56:21 pm CET",
    name: "Ip Wai Seen Sincere",
    newCountry: "",
    newShirtNumber: "13",
  },
  {
    dataId: "2023/10/10 8:35:31 am CET",
    name: "Torsten Ball",
    newCountry: "",
    newShirtNumber: "21",
  },
  {
    dataId: "2023/10/17 12:33:04 pm CET",
    name: "Delano Braumuller",
    newCountry: "Suriname",
    newShirtNumber: "16",
  },
  {
    dataId: "2023/10/10 11:33:55 am CET",
    name: "Delano Braumuller",
    newShirtNumber: "delete",
  },
  {
    dataId: "2023/10/12 4:50:37 am CET",
    name: "è’å·»ã€€ä¿Šä¹Ÿ",
    newCountry: "Japan",
    newShirtNumber: "17",
  },
];

(async function example() {
  try {
    await mongoose.connect(uri).then(async () => {
      await BiographicalData.deleteMany();
      const results = [];
      const wkTeams = await WkTeams.find();
      fs.createReadStream("./data/player-information-wkc-test.csv")
        .pipe(csv())
        .on("data", (data) => results.push(data))
        .on("end", async () => {
          for (const result of results) {
            const correction = corrections.find(
              (c) => c.dataId === result.dataId
            );
            const skip = correction && correction.newShirtNumber === "delete";
            if (!skip) {
              if (correction?.newShirtNumber) {
                result.shirtNumber = correction.newShirtNumber;
              }
              if (correction?.newCountry) {
                result.country = correction.newCountry;
              }

              if (result.country === "Catalunya") {
                result.country = "Catalonia";
              }
              const team = wkTeams.find(
                (t) => t.teamName === result.country.trim()
              );
              if (team) {
                result.teamId = team.teamId;
                result.name = result.name.trim();
                await BiographicalData.create(result);
              } else {
                console.error(
                  "could not find team for ",
                  result.country,
                  "for",
                  result.name
                );
              }
            }
          }
        });
    });

    // process.exit();
  } finally {
    console.info("done");
  }
})();
