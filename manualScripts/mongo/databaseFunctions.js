const { LOCAL_MONGO_URI, ONLINE_MONGO_URI } = require("../connectionStrings");
const { MongoClient } = require("mongodb");
const { exec } = require("child_process");
const mongoose = require("mongoose");
mongoose.set("strictQuery", true);
const { Table } = require("console-table-printer");
// eslint-disable-next-line no-unused-vars
const colors = require("colors");

const WkPlayers = require("../../models/wk/wkPlayers");
const WkTeams = require("../../models/wk/wkTeams");
const WkMatchPlayers = require("../../models/wk/wkMatchPlayers");
const WkCompetitions = require("../../models/wk/wkCompetitions");
const WkActions = require("../../models/wk/wkActions");
const WkMatches = require("../../models/wk/wkMatches");

// const ONLINE_MONGO_URI = "mongodb://127.0.0.1:27017/backupKorfballData";
const {
  handleConfirmation,
  getFolderPathForDumpFromLocal,
  getUniqueFolderPath,
  compareArrays,
  addSpaceBeforeCapital,
  updateMatchData,
} = require("./databaseHelperFunctions");

const { collectionsObjects, commandObjects } = require("./mongoCommandsData");

const auditMatchData = (props) => {
  const { actions, players, match } = updateMatchData({
    actions: props.actions,
    players: props.matchPlayers,
    teams: props.teams,
    match: props.match,
  });
  const matchPlayers = players;
  const wkPlayers = props.wkPlayers;
  const alwaysEightPlayersPerRole = actions.reduce((acc, action) => {
    return (
      acc &&
      action.attackPlayerIds.length === 8 &&
      action.defencePlayerIds.length === 8
    );
  }, true);
  const allPlayerOutIdsOnPitch = actions.reduce((acc, action, index) => {
    if (action.type === "substitution") {
      const previousAction = index > 0 ? actions[index - 1] : null;
      if (!previousAction) return false;
      const previousOnPitchPlayerIds = [
        ...new Set([
          ...previousAction.attackPlayerIds,
          ...previousAction.defencePlayerIds,
        ]),
      ];
      return acc && previousOnPitchPlayerIds.includes(action.playerOutId);
    } else {
      return acc;
    }
  }, true);
  const matchPlayersEqualWkPlayers = compareArrays(
    matchPlayers.map((p) => p.playerId),
    wkPlayers.map((p) => p.playerId)
  );
  const wkPlayersAverageOnPitchTime =
    wkPlayers.reduce((acc, val) => {
      return (
        acc +
        val.matchesStats?.find((m) => m.matchId === match.matchId)?.timeOnPitch
      );
    }, 0) / 16;
  const wkPlayersAverageOnPitchTimeCorrect =
    parseInt(wkPlayersAverageOnPitchTime, 10) === match.gameLength * 60;
  const scoresCorrect =
    actions.filter((a) => a.type === "score" && a.teamId === match.homeTeamId)
      .length === match.homeScore &&
    actions.filter((a) => a.type === "score" && a.teamId === match.awayTeamId)
      .length === match.awayScore;
  const goalsScoredByPlayerInAttack = actions
    .filter((a) => a.type === "score")
    .reduce((acc, action) => {
      return action.type === "score"
        ? acc && action.attackPlayerIds.includes(action.playerId)
        : acc;
    }, true);
  return {
    allGood:
      alwaysEightPlayersPerRole &&
      allPlayerOutIdsOnPitch &&
      matchPlayersEqualWkPlayers &&
      wkPlayersAverageOnPitchTimeCorrect &&
      goalsScoredByPlayerInAttack &&
      scoresCorrect,
    matchId: match.matchId,
    competitionId: match.competitionId,
    gameName: match.game_name,
    alwaysEightPlayersPerRole,
    allPlayerOutIdsOnPitch,
    matchPlayersEqualWkPlayers,
    wkPlayersAverageOnPitchTimeCorrect,
    scoresCorrect,
    goalsScoredByPlayerInAttack,
  };
};

const auditCompetitions = async ({ latest }) => {
  const result = await new Promise((resolve) => {
    mongoose.connect(LOCAL_MONGO_URI).then(async () => {
      const competitionResults = [];
      const competitions = await WkCompetitions.find({ leagueId: "wk" })
        .sort({ competitionId: -1 })
        .limit(latest ? 1 : Infinity);
      for (const competition of competitions) {
        let allGood = true;
        let goodMatchesCount = 0;
        const badMatches = [];
        const { competitionId } = competition;
        const matches = await WkMatches.find({
          competitionId,
          finished: 1,
        });
        for (const match of matches) {
          const { matchId } = match;
          const actions = await WkActions.find({ matchId }).sort({ _id: 1 });
          const matchPlayers = await WkMatchPlayers.find({ matchId });
          const matchPlayerIds = matchPlayers.map((p) => p.playerId);
          const wkPlayers = await WkPlayers.find({
            playerId: { $in: matchPlayerIds },
          });
          const teams = await WkTeams.find({
            teamId: { $in: [match.homeTeamId, match.awayTeamId] },
          });
          const audit = auditMatchData({
            actions,
            matchPlayers,
            wkPlayers,
            match,
            teams,
          });
          allGood = allGood && audit.allGood;
          if (!audit.allGood) {
            badMatches.push(audit);
          } else {
            goodMatchesCount++;
          }
        }
        competitionResults.push({
          competitionId,
          allGood,
          goodMatchesCount,
          badMatches,
        });
      }
      resolve(competitionResults);
    });
  });
  return result;
};

const dumpFromLocalWithExceptions = async ({ exceptions }) => {
  const folderPath = getUniqueFolderPath(
    getFolderPathForDumpFromLocal({
      prefix: exceptions.length
        ? `${exceptions.map((e) => `no_${e}`).join("_")}_`
        : "",
    })
  );
  console.log(
    `dumping from local `,
    `${exceptions.length ? `with exceptions ${exceptions}` : `no exceptions`}`
      .blue,
    ` to `,
    folderPath.blue
  );
  const mongoString = `mongodump --host 127.0.0.1 -d newKorfballData ${exceptions
    .map((e) => `--excludeCollection ${e}`)
    .join(" ")} --out ${folderPath}`;
  const {
    stdout: out,
    stderr: err,
    error: error,
  } = await new Promise((resolve, reject) => {
    exec(mongoString, (error, stdout, stderr) => {
      if (error) {
        reject(error);
      } else {
        resolve({ stdout, stderr });
      }
    });
  });
  const {
    stdout: moveFileOut,
    stderr: moveFileErr,
    error: moveFileError,
  } = await new Promise((resolve, reject) => {
    exec(
      `mv ${folderPath}/newKorfballData/* ${folderPath} && rmdir "${folderPath}/newKorfballData"`,
      (error, stdout, stderr) => {
        if (error) {
          reject(error);
        } else {
          resolve({ stdout, stderr });
        }
      }
    );
  });
  return {
    folderPath,
    out,
    err,
    error,
    moveFileOut,
    moveFileErr,
    moveFileError,
  };
};

const dumpFromLocalSpecificCollections = async ({
  collections,
  folderPrefix,
}) => {
  const folderPath = getUniqueFolderPath(
    getFolderPathForDumpFromLocal({
      prefix: folderPrefix,
    })
  );
  const client = new MongoClient(LOCAL_MONGO_URI);
  await client.connect();
  const db = client.db();
  const allCollections = (await db.listCollections().toArray()).map(
    (c) => c.name
  );
  const exceptions = allCollections.filter((c) => !collections.includes(c));
  const dumpString = `mongodump --host 127.0.0.1 -d newKorfballData ${exceptions
    .map((e) => `--excludeCollection ${e}`)
    .join(" ")} --out ${folderPath}`;
  const {
    stdout: out,
    stderr: err,
    error: error,
  } = await new Promise((resolve, reject) => {
    exec(dumpString, (error, stdout, stderr) => {
      if (error) {
        reject(error);
      } else {
        resolve({ stdout, stderr });
      }
    });
  });
  const {
    stdout: moveFileOut,
    stderr: moveFileErr,
    error: moveFileError,
  } = await new Promise((resolve, reject) => {
    exec(
      `mv ${folderPath}/newKorfballData/* ${folderPath} && rmdir "${folderPath}/newKorfballData"`,
      (error, stdout, stderr) => {
        if (error) {
          reject(error);
        } else {
          resolve({ stdout, stderr });
        }
      }
    );
  });
  return {
    folderPath,
    out,
    err,
    error,
    moveFileOut,
    moveFileErr,
    moveFileError,
  };
};

const dumpAllFromLocal = async () => {
  const folderPath = getUniqueFolderPath(
    getFolderPathForDumpFromLocal({ prefix: "" })
  );
  const {
    stdout: out,
    stderr: err,
    error: error,
  } = await new Promise((resolve, reject) => {
    exec(
      `mongodump --host 127.0.0.1 -d newKorfballData --excludeCollection users --out ${folderPath}`,
      (error, stdout, stderr) => {
        if (error) {
          reject(error);
        } else {
          resolve({ stdout, stderr });
        }
      }
    );
  });
  const {
    stdout: moveFileOut,
    stderr: moveFileErr,
    error: moveFileError,
  } = await new Promise((resolve, reject) => {
    exec(
      `mv ${folderPath}/newKorfballData/* ${folderPath} && rmdir "${folderPath}/newKorfballData"`,
      (error, stdout, stderr) => {
        if (error) {
          reject(error);
        } else {
          resolve({ stdout, stderr });
        }
      }
    );
  });
  return {
    folderPath,
    out,
    err,
    error,
    moveFileOut,
    moveFileErr,
    moveFileError,
  };
};

const dropOnlineDataExceptSpecificCollections = async ({ exceptions }) => {
  try {
    if (!exceptions.length) {
      throw new Error(
        `About to drop online data but no exceptions specified`.red
      );
    }
    const ok = handleConfirmation({
      question: `Are you really sure you want to drop online except ${exceptions.join(
        "/"
      )}`,
    });
    if (ok) {
      const client = new MongoClient(ONLINE_MONGO_URI);
      await client.connect();
      const db = client.db();
      const allCollections = (await db.listCollections().toArray()).map(
        (c) => c.name
      );
      const collectionsToDrop = allCollections.filter(
        (c) => !exceptions.includes(c)
      );
      for (const collectionName of collectionsToDrop) {
        await db.collection(collectionName).drop();
      }
      return "Success";
    }
  } catch (error) {
    return `Error: ${error.message}`;
  }
};

const uploadToAtlasFromLocalFolder = async ({ folderPath }) => {
  const mongoString = `mongorestore --uri=${ONLINE_MONGO_URI} --db=newKorfballData --drop ${folderPath}`;
  const {
    stdout: out,
    stderr: err,
    error: error,
  } = await new Promise((resolve, reject) => {
    exec(mongoString, (error, stdout, stderr) => {
      if (error) {
        reject(error);
      } else {
        resolve({ stdout, stderr });
      }
    });
  });
  return { folderPath, out, err, error };
};

const showAllCollections = async (audit) => {
  const localClient = await MongoClient.connect(LOCAL_MONGO_URI);
  const remoteClient = await MongoClient.connect(ONLINE_MONGO_URI);
  const localDb = localClient.db();
  const remoteDb = remoteClient.db();
  const localCurrentCollections = (await localDb.listCollections().toArray())
    .map((c) => c.name)
    .filter((c) => c !== "localmodels")
    .sort((a, b) => (b > a ? -1 : 1));
  const remoteCurrentCollections = (await remoteDb.listCollections().toArray())
    .map((c) => c.name)
    .filter((c) => c !== "localmodels")
    .sort((a, b) => (b > a ? -1 : 1));
  const results = [];
  for (const obj of collectionsObjects) {
    let localCount = 0;
    let remoteCount = 0;
    let localDocumentIds = [];
    let remoteDocumentIds = [];
    let dataSynced;
    if (localCurrentCollections.includes(obj.collection)) {
      const localCollection = localDb.collection(obj.collection);
      localCount = await localCollection.countDocuments();
      const localDocumentData = await localCollection
        .find({}, { projection: { _id: 1, __v: 1 } })
        .toArray();
      localDocumentIds = localDocumentData.map((doc) => doc._id.toString());
    }
    if (remoteCurrentCollections.includes(obj.collection)) {
      const remoteCollection = remoteDb.collection(obj.collection);
      remoteCount = await remoteCollection.countDocuments();
      const remoteDocumentData = await remoteCollection
        .find({}, { projection: { _id: 1, __v: 1 } })
        .toArray();
      remoteDocumentIds = remoteDocumentData.map((doc) => doc._id.toString());
      if (audit) {
        dataSynced = compareArrays(localDocumentIds, remoteDocumentIds);
      }
    }
    results.push({
      model: obj.model,
      localCount,
      remoteCount,
      dataSynced,
    });
  }
  const tableColumns = [
    { name: "model", alignment: "left", color: "blue" },
    { name: "localCount", alignment: "right" },
    { name: "remoteCount", alignment: "right" },
    { name: "different", alignment: "right" },
    { name: "_idsMatch", alignment: "right" },
  ].filter((c) => (audit ? true : c.name !== "_idsMatch"));
  const p = new Table({
    columns: tableColumns,
  });
  results.forEach((result) => {
    const { model, localCount, remoteCount, dataSynced } = result;
    const rowObject = {
      model,
      localCount,
      remoteCount,
      different: localCount === remoteCount ? "" : "x",
    };
    if (audit) {
      rowObject._idsMatch = dataSynced;
    }
    p.addRow(
      { ...rowObject },
      {
        color:
          localCount === remoteCount && (!audit || dataSynced)
            ? "green"
            : "red",
      }
    );
  });
  p.printTable();
};

const showCommands = () => {
  commandObjects.forEach((obj) => {
    const {
      command,
      acceptedArgument,
      confirmationQuestion,
      helpMessage,
      includes,
      exceptions,
    } = obj;
    console.log("command".gray, command.yellow, " || ", helpMessage());
    if (acceptedArgument) {
      console.log("argument".gray, acceptedArgument);
    }
    if (exceptions) {
      console.log(
        "baseExceptions".gray,
        exceptions({ args: [] }).join("/").green
      );
    }
    if (includes) {
      console.log("includes".gray, includes({ args: [] }).join("/").green);
    }
    if (confirmationQuestion) {
      console.log("confirm".gray, confirmationQuestion({ args: [] }));
    }
    console.log(" ");
  });
};

const summary = () => {
  commandObjects.forEach((obj) => {
    console.log(obj.command.blue, " ", addSpaceBeforeCapital(obj.command));
  });
};

const leagueCollectionObjects = [
  { model: "actions", collection: "actions" },
  { model: "commentaryMatches", collection: "commentarymatches" },
  { model: "commentaryMatchplayers", collection: "commentarymatchplayers" },
  { model: "commentaryTeams", collection: "commentaryteams" },
  { model: "commentators", collection: "commentators" },
  { model: "competitions", collection: "competitions" },
  { model: "contactMessages", collection: "contact-messages" },
  { model: "divisions", collection: "divisions" },
  { model: "importStatuses", collection: "import-statuses" },
  { model: "leagues", collection: "leagues" },
  { model: "matches", collection: "matches" },
  { model: "matchTags", collection: "matchtags" },
  { model: "players", collection: "players" },
  { model: "tagMatches", collection: "tagmatches" },
  { model: "teams", collection: "teams" },
  { model: "tempWkplayers", collection: "temp-wkplayers" },
  { model: "uniquePlayers", collection: "uniqueplayers" },
  { model: "users", collection: "users" },
  { model: "videoShorts", collection: "videoshorts" },
  { model: "wkActions", collection: "wkactions" },
  { model: "wkCompetitions", collection: "wkcompetitions" },
  { model: "wkHistoricalWkcMatches", collection: "wkHistoricalwkcmatches" },
  { model: "wkLinkedPlayers", collection: "wklinkedplayers" },
  { model: "wkMatches", collection: "wkmatches" },
  { model: "wkMatchPlayers", collection: "wkmatchplayers" },
  { model: "wkPlayers", collection: "wkplayers" },
  { model: "wkReferees", collection: "wkreferees" },
  { model: "wkTeams", collection: "wkteams" },
];

const updateLeagueId = async () => {
  const localClient = await MongoClient.connect(LOCAL_MONGO_URI);
  const localDb = localClient.db();
  for (const collectionObject of leagueCollectionObjects) {
    const localCollection = localDb.collection(collectionObject.collection);
    const leagueRecords = await localCollection.countDocuments({
      leagueId: { $ne: null },
    });
    if (leagueRecords) {
      console.log(collectionObject.collection, leagueRecords);
    }
  }
};

module.exports = {
  showAllCollections,
  dumpAllFromLocal,
  dropOnlineDataExceptSpecificCollections,
  dumpFromLocalWithExceptions,
  dumpFromLocalSpecificCollections,
  uploadToAtlasFromLocalFolder,
  showCommands,
  summary,
  auditCompetitions,
  updateLeagueId,
};
