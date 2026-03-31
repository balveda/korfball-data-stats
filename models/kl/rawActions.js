const mongoose = require("mongoose");

// changed ids to Number
const actionsSchema = new mongoose.Schema({
  // done
  matchId: Number,
  homeTeam: String,
  awayTeam: String,
  homeTeamId: Number,
  awayTeamId: Number,
  attackDivision: String,
  defenceDivision: String,
  matchComplete: Boolean,
  currentAttackTime: Number,
  actionType: String,
  attackIndex: Number,
  phase: Number,
  attackTeam: String,
  defenceTeam: String,
  attackTeamId: Number,
  defenceTeamId: Number,
  homeScore: Number,
  awayScore: Number,
  actionId: Number,
  comment: String,
  matchTimeInPeriod: Number,
  matchTime: Number,
  matchPeriod: Number,
  startOfPeriod: Number,
  endOfPeriod: Number,
  startTeamId: Number,
  competitionId: Number,
  lastActionOfAttack: Boolean,
  startAttackIndex: Number,
  addToMatchTime: Number,
  // added to kl-actions
  parentActionType: String,
  elapsedSeconds: Number,
  homePlayerId: Number,
  awayPlayerId: Number,
  aktieObject: Object,
  aktienummer: Number,
  opstelling: String,
  fixed: Boolean,

  // unallocated
  clockStatus: String,
  changeOfPossession: Number,
  possessionTeamId: Number,
  actionIndex: Number,
  createdAt: Number, // have to wait to get start time but for now using elapsedSeconds
  actionDuration: Number,
  scoringTeam: String,

  // attacks stuff
  matchTimeSinceLastShot: Number,
  shotNumberInThisAttack: Number,

  // steal stuff
  steal: Number,
  stealPossessionTeamId: Number,

  // timeout stuff
  timeOut: Number,
  timeOutTeamId: Number,

  // substitution stuff
  substitutionTeamId: Number,
  substitutionGender: String,
  playerInId: Number,
  playerOutId: Number,

  // whistle stuff
  whistlePossessionTeamId: Number,
  whistleType: String,

  // card stuff
  cardGiven: Number,
  cardType: String,
  cardTeamId: Number,
  cardPlayerId: Number,
  cardGender: String,

  // golden goal stuff
  goldenGoal: Boolean,
  goldenGoalSwitchedDivisions: Boolean,
  goldenGoalStartDivision: String,
  goldenGoalStartTeamId: Number,

  // players stuff
  goldenGoalAttackPlayerId: Number,
  attackDivisionPlayers: Array,
  defenceDivisionPlayers: Array,
  attackDivisionId: String,
  defenceDivisionId: String,
  otherEndAttackDivisionId: String,
  otherEndDefenceDivisionId: String,

  playerName: String,
  playerId: Number,
  playerGender: String,

  // shot stuff
  teamId: Number, // only adding for shot
  shotPossessionFinal: String,
  goal: Number,
  shot: Number,
  shootingPlayerId: Number,
  collect: Number,
  collectName: String,
  collectPlayerId: Number,
  assistPlayerId: Number,
  shotOutcome: String,
  assist: Number,
  assistName: String,
  shotType: String,
  shotPossessionTeamId: Number,
  shotPossession: String,

  // not needed
  competitionName: String,
  wkCompetitionId: Number,
  saveAction: Boolean,
  opponentPlayer: Object,
  opponentName: String,
  opponentId: Number,
  opponentTeam: Object,
  inputStep: Object,
  userInputStartTeam: Boolean,
  userInputTeamEnds: Boolean,
  attackStartTime: Number,
  outcomeAt: Number,
  possessionAt: Number,
  attackDuration: Number,
  realTimeCreatedAt: Number,
  checkActionFlag: Boolean,
  notCapturedOnVideo: Boolean,
  tempOldActionIndex: Number,
  persistAction: Boolean,
  forceSubPending: Boolean,
  deleteFlag: Boolean,
  matchElapsedTime: Number,
  videoTime: Number, // ?
  actionPlayerPosition: String,
  shotLocation: Object,
  penaltyPending: Boolean,
  freePassPending: Boolean,
  startLeftTeamId: Number,
  startRightTeamId: Number,
  matchEnded: Boolean,
  isMatchAction: Boolean,
  currentInputIndex: Number,
  attackTeamIndex: Number,
});

module.exports = mongoose.model("kl-raw-actions", actionsSchema);
