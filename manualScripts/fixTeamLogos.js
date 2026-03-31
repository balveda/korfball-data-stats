const { LOCAL_MONGO_URI } = require('../manualScripts/connectionStrings');

const mongoose = require('mongoose');
mongoose.set('strictQuery', true);
const WkTeams = require('../models/wk/wkTeams');

(async function example() {
  try {
    console.info('started');
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const teams = await WkTeams.find();
      for (const team of teams) {
        if (team.logoType === 'customLogos1' && !team.logoDimensions) {
          const lookUpTeam = await WkTeams.findOne({
            logoIdentifier: team.logoIdentifier,
          });
          if (lookUpTeam) {
            team.logoDimensions = lookUpTeam.logoDimensions;
            await team.save();
          } else {
            team.logoDimensions = { width: 90, height: 60 };
            await team.save();
          }

          console.log(team.teamName, lookUpTeam.teamName);
        }
      }
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    console.info('done');
    process.exit();
  }
})();
