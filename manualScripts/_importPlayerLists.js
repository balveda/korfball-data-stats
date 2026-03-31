const mongoose = require("mongoose");

const fs = require("fs");
const pdf = require("pdf-parse");

const uri = "mongodb://127.0.0.1:27017/newKorfballData";
mongoose.set("strictQuery", true);

const WkMatches = require("../models/wk/wkMatches");
const WkPlayers = require("../models/wk/wkPlayers");
const TempWkPlayers = require("../models/wk/tempWkPlayers");
const BiographicalData = require("../models/wk/biographicalData");
const WkTeams = require("../models/wk/wkTeams");

const formatPlayerUrl = (playerName) => {
  return playerName
    ? playerName
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replaceAll(" ", "-")
    : null;
};

const parseDate = (dateStr) => {
  const [day, month, year] = dateStr.split("/");
  return new Date(year, month - 1, day);
};

const walkSync = function (dir, filesList) {
  var files = fs.readdirSync(dir);
  filesList = filesList || [];
  files.forEach(function (file) {
    if (fs.statSync(dir + file).isDirectory()) {
      filesList = walkSync(dir + file + "/", filesList);
    } else {
      filesList.push(file);
    }
  });
  return filesList;
};

const getTeamDataFromFileName = (fileName, teams) => {
  for (const team of teams) {
    if (fileName.includes(team.teamName)) {
      const { teamId, teamName } = team;
      return { teamId, teamName };
    }
  }
  return null;
};

const getTeamIdFromFileName = (fileName, teams) => {
  return getTeamDataFromFileName(fileName, teams).teamId;
};

const officialTitles = [
  "Coach",
  "Team Manager",
  "Official 1",
  "Official 2",
  "Official 3",
];

const getCompetitionTeams = async (competitionId) => {
  const homeCompetitionTeamIds = await WkMatches.find({
    competitionId,
  }).distinct("homeTeamId");
  const awayCompetitionTeamIds = await WkMatches.find({
    competitionId,
  }).distinct("awayTeamId");
  const teams = await WkTeams.find({
    teamId: { $in: [...homeCompetitionTeamIds, ...awayCompetitionTeamIds] },
  });
  return JSON.parse(JSON.stringify(teams));
};

const calculateAge = (date) => {
  return (
    (new Date(parseDate("29/10/2023")) - new Date(date)) /
    31536000000
  ).toFixed(2);
};

const hasOnPitchTime = (matchesStats) => {
  return matchesStats.reduce((acc, val) => {
    return acc || val.timeOnPitch > 0 ? true : acc;
  }, false);
};

const playerWithNoDob = "Wai Seen Ip";

const getPlayersAndOfficialsFromFiles = async (competitionId) => {
  const competitionTeams = await getCompetitionTeams(competitionId);
  const filesList = walkSync("./data/playerLists/");
  const teamOfficials = [];
  const players = [];
  const allCountryNames = await WkTeams.find().distinct("country_name");
  const allPlayers = await WkPlayers.find();
  const allPlayerUrls = allPlayers
    .filter((p) => hasOnPitchTime(p.matchesStats, p))
    .map((p) => p.playerUrl);
  for (const fileName of filesList) {
    const teamId = getTeamIdFromFileName(fileName, competitionTeams);
    let dataBuffer = fs.readFileSync(`./data/playerLists/${fileName}`);

    pdf(dataBuffer).then(function async(data) {
      const lines = data.text.split(/\r?\n/);
      for (const line of lines) {
        const startingLine = line.charAt(0) === "0" ? line.slice(1) : line;
        const shirtInteger = parseInt(startingLine);
        const stringWithoutShirtNumber = startingLine.substring(
          shirtInteger < 10 ? 1 : 2
        );
        const indexOfNextNumber = stringWithoutShirtNumber.search(/\d/);

        const sex = stringWithoutShirtNumber.substring(
          indexOfNextNumber - 1,
          indexOfNextNumber
        );
        const playerName = stringWithoutShirtNumber.substring(
          0,
          indexOfNextNumber - 1
        );
        const dob = stringWithoutShirtNumber.substring(
          indexOfNextNumber,
          indexOfNextNumber + 10
        );
        if (playerName && Number.isInteger(parseInt(line.charAt(0)))) {
          // **** correction
          if (teamId === 56 && shirtInteger === 13) {
            players.push({
              teamId: 56,
              competitionId: 156,
              shirtInteger: 13,
              playerName: "Wai Seen Sincere IP",
              sex: "F",
              playerUrl: "wai-seen-sincere-ip",
              age: calculateAge(parseDate("04/05/1987")),
            });
          } else {
            players.push({
              teamId,
              competitionId,
              shirtInteger,
              playerName,
              sex,
              playerUrl: formatPlayerUrl(playerName),
              age: calculateAge(parseDate(dob)),
            });
          }
        } else {
          let thisLine;
          let officialNationality;
          let officialTitle;
          let officialName;
          let linkedPlayerUrl;
          let officialUrl;
          for (const title of officialTitles) {
            allCountryNames.forEach((countryName) => {
              if (line.includes(countryName)) {
                thisLine = line.replace(countryName, "");
                officialNationality = countryName;
                officialTitle = title;
                officialName = thisLine.replace(title, "");
                officialUrl = formatPlayerUrl(officialName);
              }
            });
            if (officialName && line.includes(title)) {
              const officialPlayerUrl = formatPlayerUrl(officialName);
              linkedPlayerUrl = allPlayerUrls.find(
                (p) => p === officialPlayerUrl
              );
              if (!teamOfficials.find((o) => o.officialName === officialName)) {
                teamOfficials.push({
                  competitionId,
                  teamId,
                  officialTitle,
                  officialName,
                  officialNationality,
                  linkedPlayerUrl,
                  officialUrl,
                });
              }
            }
          }
        }
      }
    });
  }
  return { players, teamOfficials };
};

(async function example() {
  try {
    await mongoose.connect(uri).then(async () => {
      await TempWkPlayers.deleteMany();
      const allBiographicalData = await BiographicalData.find();
      const competitionId = 156;
      const { players, teamOfficials } = await getPlayersAndOfficialsFromFiles(
        competitionId
      );
      const competitionTeams = await getCompetitionTeams(competitionId);
      for (const team of competitionTeams) {
        const thisTeamOfficials = teamOfficials.filter(
          (o) => o.teamId === team.teamId
        );
        await WkTeams.findOneAndUpdate(
          { teamId: team.teamId },
          {
            $set: {
              teamOfficials: thisTeamOfficials,
            },
          }
        );
      }
      players
        .sort((a, b) => (b.age > a.age ? -1 : 1))
        .map((p) => {
          p.teamName = competitionTeams.reduce(
            (acc, val) => (val.teamId === p.teamId ? val.teamName : acc),
            null
          );
        });

      for (const player of players) {
        const existingPlayer = await WkPlayers.findOne({
          playerUrl: player.playerUrl,
        });
        if (existingPlayer) {
          player.playerId = existingPlayer.playerId;
          player.matchesStats = existingPlayer.matchesStats;
        }
        // **** correction
        if (player.playerName === playerWithNoDob) {
          player.playerId = 1762;
        }
        const checkBiographicalData = allBiographicalData.filter(
          (d) =>
            d.teamId === player.teamId &&
            parseInt(d.shirtNumber) === player.shirtInteger
        );
        if (checkBiographicalData.length === 1) {
          const biographicalData = checkBiographicalData[0];
          biographicalData.playerUrl = player.playerUrl;
          biographicalData.age = player.age;
          await biographicalData.save();
          player.hasBiographicalData = !!biographicalData;
        } else {
          if (checkBiographicalData.length > 1) {
            const lastRecord =
              checkBiographicalData[checkBiographicalData.length - 1];
            const recordsAreDuplicates = checkBiographicalData.reduce(
              (acc, val) => {
                return parseInt(val.shirtNumber) ===
                  parseInt(lastRecord.shirtNumber) &&
                  val.shirtNumber === lastRecord.shirtNumber &&
                  val.teamId === lastRecord.teamId &&
                  val.name === lastRecord.name
                  ? acc
                  : false;
              },
              true
            );
            if (recordsAreDuplicates) {
              const biographicalData = lastRecord;
              biographicalData.playerUrl = player.playerUrl;
              biographicalData.age = player.age;
              await biographicalData.save();
              const duplicateRecords = checkBiographicalData.slice(0, -1);
              await BiographicalData.deleteMany({
                _id: { $in: duplicateRecords.map((r) => r._id) },
              });
              console.error({ recordsAreDuplicates });
            } else {
              console.error(
                `got multiple records not duplicates`,
                checkBiographicalData.map((d) => d.name)
              );
            }
          }
        }

        delete player._id;
        delete player.__v;
        player.tempPlayer = true;
        player.tempCompetitionId = competitionId;
        player.playerGender = player.sex === "M" ? "male" : "female";
        player.country = competitionTeams.reduce((acc, val) => {
          return val.teamId === player.teamId ? val.teamName : acc;
        }, null);
        await TempWkPlayers.create(player);
      }
      for (const official of teamOfficials) {
        const biographicalData = allBiographicalData.find(
          (d) =>
            d.teamId === official.teamId &&
            d.shirtNumber &&
            d.shirtNumber.toLowerCase() === official.officialTitle.toLowerCase()
        );
        if (biographicalData) {
          biographicalData.officialUrl = official.officialUrl;
          await biographicalData.save();
        }
      }
    });
  } finally {
    console.info("done");
    //  process.exit();
  }
})();
