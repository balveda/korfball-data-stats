const { LOCAL_MONGO_URI } = require("../../manualScripts/connectionStrings");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
const KlPlayers = require("../../models/kl/klPlayers");
const WkMatches = require("../../models/wk/wkMatches");
const WkCompetitions = require("../../models/wk/wkCompetitions");
const WkTeams = require("../../models/wk/wkTeams");

var glob = require("glob"),
  path = require("path");

glob.sync("./data/2024/players/*.js").forEach(function (file) {
  require(path.resolve(file));
});

const { dos } = require("./data/2024/players/dos");
const { blauWit } = require("./data/2024/players/blauWit");
const { dvo } = require("./data/2024/players/dvo");
const { fortuna } = require("./data/2024/players/fortuna");
const { gg } = require("./data/2024/players/gg");
const { hkc } = require("./data/2024/players/hkc");
const { kcc } = require("./data/2024/players/kcc");
const { kz } = require("./data/2024/players/kz");
const { ldodk } = require("./data/2024/players/ldodk");
const { pkc } = require("./data/2024/players/pkc");
const { teams } = require("./data/2024/teams");
const { matches } = require("./data/2024/KL2024Matches");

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

function parseDateStringToISO(dateString) {
  // Split the date and time parts
  const [datePart, timePart] = dateString.split(" ");

  // Split the date into day, month, and year
  const [day, month, year] = datePart.split("/");

  // Split the time into hours, minutes, and seconds
  const [hours, minutes, seconds] = timePart.split(":");

  // Create a new Date object in the local time zone
  const localDate = new Date(
    `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`
  );

  // Get the UTC components
  const yearUTC = localDate.getUTCFullYear();
  const monthUTC = localDate.getUTCMonth() + 1; // Month is zero-based
  const dayUTC = localDate.getUTCDate();
  const hoursUTC = localDate.getUTCHours();
  const minutesUTC = localDate.getUTCMinutes();
  const secondsUTC = localDate.getUTCSeconds();

  // Format the result in ISO 8601 with the UTC offset
  const isoDateString = `${yearUTC}-${padZero(monthUTC)}-${padZero(
    dayUTC
  )}T${padZero(hoursUTC)}:${padZero(minutesUTC)}:${padZero(
    secondsUTC
  )}.000+00:00`;

  return isoDateString;
}

// Helper function to pad a number with leading zeros
function padZero(number) {
  return number.toString().padStart(2, "0");
}

(async function example() {
  try {
    console.info("started");
    await mongoose.connect(LOCAL_MONGO_URI).then(async () => {});

    const blauWitPlayers = blauWit.map((p) => {
      p.teamId = 30738;
      return p;
    });
    const dosPlayers = dos.map((p) => {
      p.teamId = 31018;
      return p;
    });

    const dvoPlayers = dvo.map((p) => {
      p.teamId = 31036;
      return p;
    });
    const fortunaPlayers = fortuna.map((p) => {
      p.teamId = 31671;
      return p;
    });

    const ggPlayers = gg.map((p) => {
      p.teamId = 31683;
      return p;
    });
    const hkcPlayers = hkc.map((p) => {
      p.teamId = 32468;
      return p;
    });
    const kccPlayers = kcc.map((p) => {
      p.teamId = 32473;
      return p;
    });
    const kzPlayers = kz.map((p) => {
      p.teamId = 28372;
      return p;
    });

    const ldodkPlayers = ldodk.map((p) => {
      p.teamId = 28622;
      return p;
    });
    const pkcPlayers = pkc.map((p) => {
      p.teamId = 25856;
      return p;
    });

    const players = [
      ...blauWitPlayers,
      ...dosPlayers,
      ...dvoPlayers,
      ...fortunaPlayers,
      ...ggPlayers,
      ...hkcPlayers,
      ...kccPlayers,
      ...kzPlayers,
      ...ldodkPlayers,
      ...pkcPlayers,
    ];

    const klPlayers = await KlPlayers.find();

    const newPlayers = players
      .map((player) => {
        let p = player;
        if (!p.name) {
          p = player[0];
        }
        const team = teams.find((t) => t.teamId === player.teamId);
        const klPlayer = klPlayers.find(
          (klPlayer) =>
            formatPlayerUrl(klPlayer.playerName) ===
            formatPlayerUrl(p.name.full)
        );

        return {
          klPlayerId: p.ref_id,
          playerGender: p.gender === "Male" ? "male" : "female",
          teamId: player.teamId,
          photo: p.photo,
          playerName: p.name.full,
          teamName: team.teamName,
          playerId: klPlayer ? klPlayer.playerId : null,
          role: p.role[0],
          shirtInteger: p.number,
          playerUrl: formatPlayerUrl(p.name.full),
          team2024Id: player.teamId,
        };
      })
      .filter((p) => p.role !== "coach");

    let newPlayerId = 12000;

    const savePlayers = newPlayers.map((p) => {
      if (!p.playerId) {
        p.playerId = newPlayerId;
        newPlayerId++;
      }
      return p;
    });

    const competitionId = 2024;
    const saveMatches = matches.map((m, index) => {
      m.klMatchId = m.matchId;
      m.matchId = parseInt(`2024${index < 10 ? "0" : ""}${index + 1}`);
      m.matchRound = Math.floor((index + 5) / 5);
      m.competitionTitle = "Korfbal League 2023-2024";
      m.date = parseDateStringToISO(`${m.date} ${m.time}:00`);
      m.competitionId = competitionId;
      m.startTeamId = m.homeTeamId;
      m.leagueId = "kl";
      return m;
    });
    // for (const match of saveMatches) {
    //   await WkMatches.findOneAndReplace({ klMatchId: match.klMatchId }, match, {
    //     upsert: true,
    //   });
    // }
    for (const player of savePlayers) {
      const mongoPlayer = await KlPlayers.findOne({
        playerId: player.playerId,
      });
      if (mongoPlayer) {
        mongoPlayer.teamIds = [
          ...mongoPlayer.teamIds
            .filter((t) => t !== player.teamId)
            .filter((t) => t),
          player.teamId,
        ];
        mongoPlayer.photo = player.photo;
        mongoPlayer.shirtInteger = player.shirtInteger;
        mongoPlayer.klPlayerId = player.klPlayerId;
        mongoPlayer.team2024Id = player.teamId;
        await mongoPlayer.save();
      } else {
        player.teamIds = [player.teamId];
        await KlPlayers.findOneAndReplace(
          { klPlayerId: player.klPlayerId },
          player,
          {
            upsert: true,
          }
        );
      }
    }
    // const saveTeams = teams.map((t) => {
    //   t.leagueId = "kl";
    //   t.teamUrl = formatPlayerUrl(t.teamName);
    //   return t;
    // });
    // for (const team of saveTeams) {
    //   const mongoTeam = await WkTeams.findOne(
    //     { teamId: team.teamId },
    //   );
    //   if (mongoTeam) {
    //     mongoTeam.teamNameLong = team.teamNameLong;
    //     await mongoTeam.save();
    //   } else {
    //     if (team.teamName === "HKC") {
    //       team.logoType = "customLogos1";
    //       team.logoIdentifier = "HKC";
    //       team.logoDimensions = { width: 60, height: 60 };
    //       team.logoPosition = { x: -428, y: -355 };
    //       team.colour = "black";
    //       team.textColour = "white";
    //       await WkTeams.findOneAndReplace({ teamId: team.teamId }, team, {
    //         upsert: true,
    //       });
    //     }
    //   }
    // }
  } catch (error) {
    console.error("Error:", error);
  } finally {
    console.info("done");
    process.exit();
  }
})();
