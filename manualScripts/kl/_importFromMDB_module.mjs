import fs from "fs";
import MDBReader from "mdb-reader";
import KlRawLines from "../../models/kl/klRawLines.js";
import mongoose from "mongoose";
mongoose.set("strictQuery", true);
const LOCAL_MONGO_URI = "mongodb://127.0.0.1:27017/klKorfballData";

(async function example() {
  try {
    await new Promise((resolve) => {
      mongoose.connect(LOCAL_MONGO_URI).then(async () => {
        console.info("started");
        await KlRawLines.deleteMany({ competitionId: 2024 });
        let columnNames;
        let totalRows = 0;
        const buffer = fs.readFileSync("./data/raw/mdb/2024.mdb");
        const reader = new MDBReader(buffer);
        // const writeStream = fs.createWriteStream("data.csv");
        const tableNames = reader.getTableNames();
        const allData = [];
        const schema = {};
        for (const tableName of tableNames) {
          const table = reader.getTable(tableName);
          const data = table.getData();
          allData.push(...data);

          if (!columnNames) {
            columnNames = table.getColumnNames();
            console.log(columnNames);
          }
          const setUpLine = data.find((l) => l.opstelling === "PLOEG");
          console.log(data.length);

          const saveData = data.map((row) => {
            row.competitionId = 2024;
            row.competitionMatchIndex = parseInt(setUpLine.aktieomschrijving);
            row.tableName = tableName;
            totalRows++;
            return row;
          });
          await KlRawLines.insertMany(saveData).then((d) => {});
        }
        for (const key of columnNames) {
          schema[key] = allData
            .map((d) => typeof d[key])
            .reduce(
              (acc, val) => (acc.includes(val) ? acc : [...acc, val]),
              []
            );
        }
      });
    });
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("completely done");
    // process.exit();
  }
})();
