// eslint-disable-next-line no-unused-vars
const colors = require("colors");

const collectionsObjects = [{ model: "klRaw", collection: "kl-raw" }];

const commandObjects = [
  // create kl players competition stats
  {
    command: "createklplayerscompetitionsstats",
    subCommands: ["createklplayerscompetitionsstats"],
    helpMessage: () => `create kl players competition stats`,
  },
  // create kl divisions
  {
    command: "createkldivisions",
    subCommands: ["createkldivisions"],
    helpMessage: () => `create kl divisions`,
  },
  // import all wk kl data competititionId 112
  {
    command: "importwkkldata",
    subCommands: [
      // "setwkmatchidinrawlines",
      // "getallmatchplayersfromklrawlines",
      "createallrawactions",
      "auditshootingplayers",
    ],
    helpMessage: () => `import all wk-kl data`,
  },
  // import all kl data
  {
    command: "importallkldata",
    subCommands: [
      "createteamsfromklraw",
      "creatematchesfromklraw",
      "getallplayersfromklrawlines",
      "getallmatchplayersfromklrawlines",
      "createallrawactions",
      "auditshootingplayers",
      "createkldivisions",
    ],
    helpMessage: () => `import all kl data`,
  }, // checkWkDataAgainstKlRawLines
  {
    command: "setwkmatchidinrawlines",
    subCommands: ["setwkmatchidinrawlines"],
    helpMessage: () => `set wk matchId in raw lines`,
  },
  //auditshootingplayers
  {
    command: "auditshootingplayers",
    subCommands: ["auditshootingplayers"],
    helpMessage: () => `audit shooting players`,
  },
  // getallplayersfromklrawlines
  {
    command: "getallplayersfromklrawlines",
    subCommands: ["getallplayersfromklrawlines"],
    helpMessage: () => `Get all all players from Kl raw`,
  },
  // getAllMatchPlayersFromKlRawLines
  {
    command: "getallmatchplayersfromklrawlines",
    subCommands: ["getallmatchplayersfromklrawlines"],
    helpMessage: () => `Get all match players from Kl raw`,
  },
  // createAllRawActions
  {
    command: "createallrawactions",
    subCommands: ["createallrawactions"],
    helpMessage: () => `create all raw actions`,
  },
  // createTeamsFromKlRaw
  {
    command: "createTeamsFromKlRaw",
    subCommands: ["createteamsfromklraw"],
    helpMessage: () => `Create teams from KL raw`,
  },
  {
    command: "createMatchesFromKlRaw",
    subCommands: ["creatematchesfromklraw"],
    helpMessage: () => `Create matches from KL raw`,
  },
  // showAllCollections
  {
    command: "showAllCollections",
    subCommands: ["showallcollections"],
    helpMessage: () => `Show all collections`,
  },
  // auditCollections
  {
    command: "auditCollections",
    subCommands: ["auditcollections"],
    helpMessage: () => `Audit collections`,
  },
  // showCommands
  {
    command: "showCommands",
    subCommands: ["showcommands"],
    helpMessage: () => `Show commands`,
  },
  //summary
  {
    command: "summary",
    subCommands: ["summary"],
    helpMessage: () => `Show only commands`,
  },
];

const aktieObjects = [
  {
    aktnummer: 0,
    note: `sometimes 'GELE KAART' stops clock`,
  },
  {
    aktnummer: 2001,
    actionType: "shot",
    shotType: "long",
    note: `Long shot`,
  },
  {
    aktnummer: 2002,
    actionType: "shot",
    shotType: "short",
    note: `Short shot`,
  },
  {
    aktnummer: 2003,
    actionType: "shot",
    shotType: "running-in",
    note: `Running-in shot`,
  },
  {
    aktnummer: 2004,
    actionType: "shot",
    shotType: "freePass",
    note: `Free pass shot`,
  },

  {
    aktnummer: 2005,
    actionType: "whistle",
    whistleType: "freePass",
    note: `Free pass given, sometimes 'STEAL -' is a restart`,
  },
  {
    aktnummer: 2008,
    actionType: null,
    parentActionType: "shot",
    note: `Rebound sometimes 'STEAL -' sometimes no effect; sometimes is a change of possession`,
  },
  {
    aktnummer: 2009,
    actionType: null,
    parentActionType: "shot",
    note: `Steal rebound, with suspect 'STEAL -' need to check change of possession`,
  },
  {
    aktnummer: 2010,
    actionType: null,
    note: `ANDER`,
  },
  {
    aktnummer: 2011,
    actionType: null,
    parentActionType: "shot",
    note: `blocked shot`,
  },
  {
    aktnummer: 2012,
    actionType: "shot",
    shotType: "penalty",
    note: `Penalty shot`,
  },
  {
    aktnummer: 2013,
    actionType: "whistle",
    whistleType: "penalty",
    note: `Penalty given`,
  },
  {
    aktnummer: 2014,
    actionType: "steal",
    note: `steal`,
  },
  {
    aktnummer: 2015,
    actionType: "whistle",
    whistleType: "restart",
    note: `presumably shot clock violation`,
  },
  {
    aktnummer: 2016,
    actionType: "resume",
    note: `Resume sometimes 'STEAL -' award restart`,
  },
  {
    aktnummer: 2021,
    actionType: "ballOver",
    note: `Ball over - sometimes 'STEAL -' => ballOver , sometimes stops clock & ball 
    over,it is a correct to get the ball at the right end, sometimes 'TURN OVER -' => steal`,
  },
  {
    aktnummer: 2022,
    actionType: "ballOver",
    note: `Ball over`,
  },
  {
    aktnummer: 2025,
    actionType: null,
    note: `Unforced error seems to be changeOfPossession when clock is running and flag when not, one time with 'STEAL -' does nothing,`,
  },
  {
    aktnummer: 2026,
    actionType: null,
    note: `Looks to indicate that someone has gone to the feed, problaby ignore`,
  },
  {
    aktnummer: 2027,
    actionType: null,
    note: `EXTRA AKTIE 1`,
  },
  {
    aktnummer: 2029,
    actionType: null,
    note: `BALBEZIT OVER 1`,
  },
  {
    aktnummer: 2601,
    actionType: null,
    note: `Looks to indicate that someone has gone to the feed, problaby igne`,
  },
  {
    aktnummer: 2601,
    actionType: null,
    parentActionType: "shot",
    note: `Assist by player`,
  },
  {
    aktnummer: 2602,
    actionType: null,
    parentActionType: "shot",
    note: `No assist sometimes  'Gele kaart tegenstander' happend once when clocked was stopped`,
  },
  {
    aktnummer: 2801,
    actionType: "giveCard",
    cardType: "yellow",
    note: `Yellow card`,
  },
  {
    aktnummer: 2802,
    actionType: "giveCard",
    cardType: "yellow",
    note: `Yellow card, not sure difference to 2802`,
  },
  {
    aktnummer: 2804,
    actionType: "giveCard",
    cardType: "red",
    note: `Red card`,
  },
  {
    aktnummer: 2805,
    actionType: null,
    note: `Injury treatment`,
  },
  {
    aktnummer: 2806,
    actionType: null,
    note: `Injury treatment`,
  },
  {
    aktnummer: 2807,
    actionType: null,
    note: `Injury treatment`,
  },
  {
    aktnummer: 2810,
    actionType: "whistle",
    whistleType: "restart",
    note: `Time stopped`,
  },
  {
    aktnummer: 2900,
    actionType: "resume",
    note: `Resume`,
  },
  {
    aktnummer: 3001,
    actionType: "shot",
    shotType: "long",
    goal: 1,
    note: `Goal - long shot`,
  },
  {
    aktnummer: 3002,
    actionType: "shot",
    shotType: "short",
    goal: 1,
    note: `Goal - short shot`,
  },
  {
    aktnummer: 3003,
    actionType: "shot",
    shotType: "running-in",
    goal: 1,
    note: `Goal - running-in shot`,
  },
  {
    aktnummer: 3004,
    actionType: "shot",
    shotType: "freePass",
    goal: 1,
    note: `Goal - free pass shot`,
  },
  {
    aktnummer: 3005,
    actionType: "whistle",
    whistleType: "freePass",
    note: `There is a 'STEAL -' in there`,
  },
  {
    aktnummer: 3008,
    actionType: null,
    parentActionType: "shot",
    note: `Rebound, maybe steal`,
  },
  {
    aktnummer: 3009,
    actionType: null,
    parentActionType: "shot",
    note: `Steal rebound, with suspect 'STEAL -' need to check change of possession`,
  },
  {
    aktnummer: 3012,
    actionType: "shot",
    shotType: "penalty",
    goal: 1,
    note: `Goal - penalty shot`,
  },
  {
    aktnummer: 3014,
    actionType: "steal",
    note: `another steal`,
  },
  {
    aktnummer: 3015,
    actionType: "whistle",
    whistleType: "restart",
    note: `presumably shot clock violation`,
  },
  {
    aktnummer: 3016,
    actionType: "resume",
    note: `Resume sometimes 'STEAL -' award restart`,
  },
  {
    aktnummer: 3021,
    actionType: "ballOver",
    note: `Ball over - sometimes 'STEAL -' => ballOver , sometimes stops clock & ball 
    over,it is a correct to get the ball at the right end, sometimes 'TURN OVER -' => steal`,
  },
  {
    aktnummer: 3025,
    actionType: null,
    note: `Unforced error seems to be changeOfPossession when clock is running and flag when not, one time with 'STEAL -' does nothing,`,
  },
  {
    aktnummer: 4021,
    actionType: null,
    note: `Ball over or turn over [ 'BAL OVER',d 'TURN OVER' ]`,
  },
  {
    aktnummer: 4050,
    actionType: null,
    note: `EXTRA AKTIE 1`,
  },
  {
    aktnummer: 4051,
    actionType: null,
    note: `EXTRA AKTIE `,
  },
  {
    aktnummer: 4052,
    actionType: null,
    note: `BALBEZIT OVER 1`,
  },
  {
    aktnummer: 4053,
    actionType: null,
    note: `BALBEZIT OVER 2`,
  },
  {
    aktnummer: 4200,
    actionType: "timeOut",
    note: `Time out`,
  },
  {
    aktnummer: 4201,
    actionType: "timeOut",
    note: `Time out`,
  },
  {
    aktnummer: 4202,
    actionType: null,
    note: `technical time out`,
  },
  {
    aktnummer: 4300,
    actionType: "startMatch",
    note: `Start match`,
  },
  {
    aktnummer: 4400,
    actionType: "startPeriod",
    note: `Start period`,
  },
  {
    aktnummer: 4410,
    actionType: "endPeriod",
    note: `End period`,
  },
  {
    aktnummer: 4500,
    actionType: "endPeriod",
    note: `End period`,
  },
  {
    aktnummer: 4600,
    actionType: "endPeriod",
    note: `End matchj`,
  },
  {
    aktnummer: 4610,
    actionType: "endPeriod",
    note: `End period`,
  },
  {
    aktnummer: 4650,
    actionType: "resume/startPeriod",
    note: `Start golden goal`,
  },
  {
    aktnummer: 4660,
    actionType: "whistle",
    note: `End golden goal`,
  },
  {
    aktnummer: 5000,
    actionType: "substitution",
    substitutionTeam: "home",
    note: `substitution`,
  },
  {
    aktnummer: -5000,
    actionType: "substitution",
    substitutionTeam: "away",
    note: `substitution`,
  },
  {
    aktnummer: 5001,
    actionType: "substitution",
    substitutionTeam: "home",
    subIn: true,
    note: `substitution`,
  },
  {
    aktnummer: -5001,
    actionType: "substitution",
    substitutionTeam: "away",
    subIn: true,
    note: `substitution`,
  },
  {
    aktnummer: 5003,
    actionType: "giveCard",
    note: `green card`,
  },
  {
    aktnummer: 5004,
    actionType: "giveCard",
    note: `green card`,
  },
];

const allDivisionKeys = [
  "attackDivisionId",
  "defenceDivisionId",
  "otherEndAttackDivisionId",
  "otherEndDefenceDivisionId",
];

const mapDivisionKeysChangePhase = [
  { previous: "attackDivisionId", current: "defenceDivisionId" },
  { previous: "defenceDivisionId", current: "attackDivisionId" },
  {
    previous: "otherEndAttackDivisionId",
    current: "otherEndDefenceDivisionId",
  },
  {
    previous: "otherEndDefenceDivisionId",
    current: "otherEndAttackDivisionId",
  },
];

const mapDivisionKeysChangeEnd = [
  { previous: "attackDivisionId", current: "otherEndAttackDivisionId" },
  { previous: "defenceDivisionId", current: "otherEndDefenceDivisionId" },
  {
    previous: "otherEndAttackDivisionId",
    current: "attackDivisionId",
  },
  {
    previous: "otherEndDefenceDivisionId",
    current: "defenceDivisionId",
  },
];

const mapKlToWkPlayerUrls = [
  {
    klPlayerUrl: "eliska-jonakova",
    wkPlayerUrl: "eliska-jonakova-zieglerova",
  },
  {
    klPlayerUrl: "martina-klackova",
    wkPlayerUrl: "martina-jindrova-klackova",
  },
  {
    klPlayerUrl: "stepanka-jonakova",
    wkPlayerUrl: "stepanka-skalova",
  },
  {
    klPlayerUrl: "fanni-pauly",
    wkPlayerUrl: "fanni-julia-pauly",
  },
  {
    klPlayerUrl: "sara-tasnadi",
    wkPlayerUrl: "sara-zsuzsanna-tasnadi",
  },
  {
    klPlayerUrl: "attila-bellusz",
    wkPlayerUrl: "attila-istvan-bellusz",
  },
  {
    klPlayerUrl: "kristof-bellusz",
    wkPlayerUrl: "kristof-tamas-bellusz",
  },
  {
    klPlayerUrl: "tamas-berenyi",
    wkPlayerUrl: "tamas-aron-berenyi",
  },
  {
    klPlayerUrl: "viktor-bellusz",
    wkPlayerUrl: "viktor-zsolt-bellusz",
  },
  {
    klPlayerUrl: "zsolt-majer",
    wkPlayerUrl: "zsolt-ferenc-majer",
  },
  {
    klPlayerUrl: "dominic-duering",
    wkPlayerUrl: "dominic-during",
  },
  {
    klPlayerUrl: "berta-aloma-sese",
    wkPlayerUrl: "berta-leonor-aloma-sese",
  },
  {
    klPlayerUrl: "mari-hernandez-cazorla",
    wkPlayerUrl: "mari-de-los-angeles-hernandez-cazorla",
  },
  {
    klPlayerUrl: "javi-navarro-sanchez",
    wkPlayerUrl: "javier-navarro-sanchez",
  },
  {
    klPlayerUrl: "izabela-kołodziejczyk",
    wkPlayerUrl: "izabela-kolodziejczyk",
  },
  {
    klPlayerUrl: "mateusz-spychała",
    wkPlayerUrl: "mateusz-spychala",
  },
  {
    klPlayerUrl: "rafał-diadik",
    wkPlayerUrl: "rafal-diadik",
  },
  {
    klPlayerUrl: "andreia-freitas",
    wkPlayerUrl: "andreia-filipa-abreu-freitas",
  },
  {
    klPlayerUrl: "catarina-correia",
    wkPlayerUrl: "catarina-edilene-gomes-correia",
  },
  {
    klPlayerUrl: "luise-costa",
    wkPlayerUrl: "luise-costa-ruivo",
  },
  {
    klPlayerUrl: "rita-mimoso",
    wkPlayerUrl: "rita-quadros-martins-alves-mimoso",
  },
  {
    klPlayerUrl: "joao-campilho",
    wkPlayerUrl: "joao-miguel-bispo-campilho-pereira",
  },
  {
    klPlayerUrl: "julio-ruivo",
    wkPlayerUrl: "julio-duares-ruivo",
  },
  {
    klPlayerUrl: "tiago-luz",
    wkPlayerUrl: "tiago-miguel-castro-vasconcelos-luz",
  },
  {
    klPlayerUrl: "lizzie-mccloud",
    wkPlayerUrl: "elizabeth-mccloud",
  },
  {
    klPlayerUrl: "alex-bell",
    wkPlayerUrl: "alexander-bell",
  },
  {
    klPlayerUrl: "charlie-vogwill",
    wkPlayerUrl: "charles-vogwill",
  },
  {
    klPlayerUrl: "dave-brooks",
    wkPlayerUrl: "david-brooks",
  },
  {
    klPlayerUrl: "andrea-fialova",
    wkPlayerUrl: "andrea-holotova",
  },
  {
    klPlayerUrl: "jean-ayres",
    wkPlayerUrl: "jean-ayres-silva",
  },
  {
    klPlayerUrl: "bojana-jakovljevic",
    wkPlayerUrl: "rebecca-fitch-jefferies",
  },
  {
    klPlayerUrl: "janka-miklovicova",
    wkPlayerUrl: "janka-fabikova",
  },

  {
    klPlayerUrl: "rebecca-fitch",
    wkPlayerUrl: "rebecca-fitch-jefferies",
  },
  {
    klPlayerUrl: "charley-lewis",
    wkPlayerUrl: "charlotte-lewis",
  },
  {
    klPlayerUrl: "lizzie-tighe",
    wkPlayerUrl: "elizabeth-tighe",
  },
  {
    klPlayerUrl: "james-norman-–-carter",
    wkPlayerUrl: "james-norman",
  },
  {
    klPlayerUrl: "steward-mcconvery",
    wkPlayerUrl: "stewart-mcconvery",
  },
  {
    klPlayerUrl: "ruth-barbir",
    wkPlayerUrl: "ruth-campbell",
  },
];

module.exports = {
  commandObjects,
  collectionsObjects,
  aktieObjects,
  allDivisionKeys,
  mapDivisionKeysChangePhase,
  mapDivisionKeysChangeEnd,
  mapKlToWkPlayerUrls,
};
