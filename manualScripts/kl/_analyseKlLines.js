const { LOCAL_MONGO_URI } = require("../connectionStrings.js");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);

const KlRawLines = require("../../models/kl/klRawLines");

(async function example() {
  try {
    console.info("started");
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const unsorted = await KlRawLines.find({ optelveld: 1 }).distinct(
        "aktnummer"
      );
      const aktnummers = unsorted.sort((a, b) => Math.abs(a) - Math.abs(b));
      for (const aktnummer of aktnummers) {
        const aktieomschrijvings = await KlRawLines.find({
          aktnummer,
          optelveld: 1,
        }).distinct("aktieomschrijving");
      }
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    // process.exit();
  }
})();
