const { ONLINE_MONGO_URI } = require('../manualScripts/connectionStrings');
const mongoose = require('mongoose');
mongoose.set('strictQuery', true);

const WkTeams = require('../models/wk/wkTeams');

const ranking2024 = [
  {
    ranking2024: 1,
    teamName: 'Netherlands',
    teamId: 34,
  },
  {
    ranking2024: 2,
    teamName: 'Belgium',
    teamId: 35,
  },
  {
    ranking2024: 3,
    teamName: 'Chinese Taipei',
    teamId: 58,
  },
  {
    ranking2024: 4,
    teamName: 'Germany',
    teamId: 33,
  },
  {
    ranking2024: 5,
    teamName: 'Catalonia',
    teamId: 37,
  },
  {
    ranking2024: 6,
    teamName: 'Czech Republic',
    teamId: 30,
  },
  {
    ranking2024: 7,
    teamName: 'Portugal',
    teamId: 48,
  },
  {
    ranking2024: 8,
    teamName: 'Suriname',
    teamId: 258,
  },
  {
    ranking2024: 9,
    teamName: 'England',
    teamId: 113,
  },
  {
    ranking2024: 10,
    teamName: 'Hong Kong China',
    teamId: 56,
  },
  {
    ranking2024: 11,
    teamName: 'Türkiye',
    teamId: 164,
  },
  {
    ranking2024: 12,
    teamName: 'Hungary',
    teamId: 32,
  },
  {
    ranking2024: 13,
    teamName: 'China',
    teamId: 57,
  },
  {
    ranking2024: 14,
    teamName: 'Poland',
    teamId: 47,
  },
  {
    ranking2024: 15,
    teamName: 'New Zealand',
    teamId: 54,
  },
  {
    ranking2024: 16,
    teamName: 'Australia',
    teamId: 52,
  },
  {
    ranking2024: 17,
    teamName: 'Malaysia',
    teamId: 188,
  },
  {
    ranking2024: 18,
    teamName: 'Slovakia',
    teamId: 116,
  },
  {
    ranking2024: 19,
    teamName: 'India',
    teamId: 55,
  },
  {
    ranking2024: 20,
    teamName: 'Ireland',
    teamId: 172,
  },
  {
    ranking2024: 21,
    teamName: 'Thailand',
    teamId: 321,
  },
  {
    ranking2024: 22,
    teamName: 'Japan',
    teamId: 217,
  },
  {
    ranking2024: 23,
    teamName: 'Brazil',
    teamId: 214,
  },
  {
    ranking2024: 24,
    teamName: 'Switzerland',
    teamId: 250,
  },
  {
    ranking2024: 25,
    teamName: 'Serbia',
    teamId: 165,
  },
  {
    ranking2024: 26,
    teamName: 'France',
    teamId: 169,
  },
  {
    ranking2024: 27,
    teamName: 'South Africa',
    teamId: 115,
  },
  {
    ranking2024: 28,
    teamName: 'Wales',
    teamId: 117,
  },
  {
    ranking2024: 29,
    teamName: 'Philippines',
    teamId: 263,
  },
  {
    ranking2024: 30,
    teamName: 'Greece',
    teamId: 166,
  },
  {
    ranking2024: 31,
    teamName: 'Scotland',
    teamId: 168,
  },
  {
    ranking2024: 32,
    teamName: 'Morocco',
    teamId: 306,
  },
  {
    ranking2024: 33,
    teamName: 'Zimbabwe',
    teamId: 220,
  },
  {
    ranking2024: 34,
    teamName: 'Ivory Coast',
    teamId: 307,
  },
  {
    ranking2024: 35,
    teamName: 'Argentina',
    teamId: 256,
  },
  {
    ranking2024: 36,
    teamName: 'Sweden',
    teamId: 170,
  },
  {
    ranking2024: 37,
    teamName: 'Ukraine',
    teamId: 248,
  },
  {
    ranking2024: 38,
    teamName: 'Armenia',
    teamId: 46,
  },
  {
    ranking2024: 39,
    teamName: 'Indonesia',
    teamId: 218,
  },
  {
    ranking2024: 40,
    teamName: 'Ghana',
    teamId: 309,
  },
  {
    ranking2024: 40,
    teamName: 'Zambia',
    teamId: 221,
  },
  {
    ranking2024: 42,
    teamName: 'United States',
    teamId: 114,
  },
  {
    ranking2024: 43,
    teamName: 'Singapore',
    teamId: 318,
  },
  {
    ranking2024: 44,
    teamName: 'Colombia',
    teamId: 213,
  },
  {
    ranking2024: 45,
    teamName: 'Costa Rica',
    teamId: 255,
  },
  {
    ranking2024: 45,
    teamName: 'Dominican Republic',
    teamId: 257,
  },
  {
    ranking2024: 45,
    teamName: 'Italy',
    teamId: 163,
  },
  {
    ranking2024: 45,
    teamName: 'Korea',
    teamId: 176,
  },
  {
    ranking2024: 45,
    teamName: 'Luxembourg',
    teamId: 171,
  },
  {
    ranking2024: 45,
    teamName: 'Macau China',
    teamId: 53,
  },
  {
    ranking2024: 45,
    teamName: 'Malawi',
    teamId: 219,
  },
  {
    ranking2024: 45,
    teamName: 'Romania',
    teamId: 167,
  },
  {
    ranking2024: 45,
    teamName: 'Russia',
    teamId: 31,
  },
  {
    ranking2024: 45,
    teamName: 'Sri Lanka',
    teamId: 242,
  },
  {
    ranking2024: 67,
    teamName: 'Mexico',
    teamId: 215,
  },
];

(async function example() {
  try {
    console.info('started');
    await mongoose.connect(ONLINE_MONGO_URI).then(async () => {
      const foundTeamNames = [];
      const wkTeams = await WkTeams.find({
        leagueId: 'wk',
        seniorInternationalTeam: true,
      });
      for (const team of wkTeams) {
        const rankingObject = ranking2024.find(
          (r) => parseInt(r.teamId) === team.teamId,
        );
        if (rankingObject && rankingObject.ranking2024) {
          foundTeamNames.push(team.teamName);
          team.ranking2024 = parseInt(rankingObject.ranking2024);
          await team.save();
        } else {
          delete team.ranking2024;
          await team.save();
          console.log(team.teamName, team.teamId);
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
