const { LOCAL_MONGO_URI } = require("../connectionStrings.js");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
const csv = require("csv-parser");
const fs = require("fs");
const KlRawLines = require("../../models/kl/klRawLines");

(async function example() {
  try {
    console.info("started");
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      await KlRawLines.deleteMany({ competitionId: 2019 });
      const results = [];
      fs.createReadStream("./data/raw/csv/KL2019.csv")
        .pipe(csv())
        .on("data", (data) => {
          data.competitionId = parseInt(data.competitionId);
          data.competitionMatchIndex = parseInt(data.competitionMatchIndex);
          data.aktienummer = parseInt(data.aktienummer);
          data.doelpuntenvoor = parseInt(data.doelpuntenvoor);
          data.doelpuntentegen = parseInt(data.doelpuntentegen);
          data.tijdtotaal = parseInt(data.tijdtotaal);
          data.tijdscherm = parseInt(data.tijdscherm);
          data.nummerscherm = parseInt(data.nummerscherm);
          data.nummervideo = parseInt(data.nummervideo);
          data.aktnummer = parseInt(data.aktnummer);
          data.optelveld = data.optelveld ? parseInt(data.optelveld) : null;
          data.absoluut = data.absoluut
            ? new Date((data.absoluut - 25569) * 86400 * 1000)
            : null;
          results.push(data);
        })
        .on("end", async () => {
          await KlRawLines.insertMany(results).then(() => {
            console.info("inserted", results.length, "records");
          });
        });
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    // process.exit();
  }
})();
