const fetch = require("node-fetch");
const fs = require("fs");
const path = require("path");
const sizeOf = require("image-size");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);

const WkCompetitions = require("../models/wk/wkCompetitions");

const uri = "mongodb://127.0.0.1:27017/newKorfballData";

(async function downloadImages() {
  await mongoose.connect(uri).then(async () => {
    try {
      const competitions = await WkCompetitions.find({
        featuredImage: { $ne: null },
      });
      for (const competition of competitions) {
        if (competition.featuredImage) {
          const imageUrl = `https://korfdata.s3.eu-central-1.amazonaws.com${competition.featuredImage}`;
          const fileName = path.basename(imageUrl); // Extract filename from URL
          const filePath = path.join("./images", fileName);
          await new Promise((resolve, reject) => {
            fetch(imageUrl)
              .then((res) => {
                res.body
                  .pipe(fs.createWriteStream(filePath))
                  .on("finish", resolve)
                  .on("error", reject);
              })
              .catch(reject);
          });
          const dimensions = sizeOf(`./images/${fileName}`);
          competition.featuredImageWidth = dimensions.width;
          competition.featuredImageHeight = dimensions.height;
          await competition.save();
        }
      }
    } catch (error) {
      console.error(
        "Error connecting to MongoDB or inserting image data:",
        error
      );
    } finally {
      process.exit();
    }
  });
})();
