const optionLabels = [
  { option: "hit", label: "reset" },
  { option: "missed", label: "miss" },
  { option: "yes", label: "Yes" },
  { option: "no", label: "No" },
  { option: "startTeam", label: "set attack team" },
  { option: "goToPreviousAction", label: "previous action" },
  { option: "goToNextAction", label: "next action" },
  { option: "setActionTime", label: "set attack time" },
  { option: "teamEnds", label: "set team sides" },
  { option: "goldenGoalStartTeam", label: "set attack team" },
  { option: "goldenGoalTeamEnds", label: "set team sides" },
  { option: "goldenGoalStartDivision", label: "set attack division" },
  { option: "awardSteal", label: "Steal" },
  { option: "yellow", label: "yellow card" },
  { option: "red", label: "red card" },
  { option: "giveCard", label: "card" },
  { option: "endPeriod", label: "end period" },
  { option: "matchNotStarted", label: "match not started" },
  { option: "periodNotStarted", label: "period not started" },
  { option: "startMatchCapture", label: "match ready to start" },
  { option: "freePass", label: "free pass" },
  { option: "penalty", label: "penalty" },
  { option: "penaltyShot", label: "penalty" },
  { option: "shotType", label: "shot type" },
  { option: "actionPlayer", label: "" },
  { option: "opponentPlayer", label: "vs" },
  { option: "shotOutcome", label: "shot outcome" },
  { option: "assistPlayer", label: "assist" },
  { option: "collectPlayer", label: "collect" },
  { option: "goal", label: "goal" },
  { option: "goalOtherTeam", label: "goal" },
  { option: "lost", label: "ball lost" },
  { option: "retained", label: "ball retained" },
  { option: "blocked", label: "shot blocked" },
  { option: "restart", label: "re-start" },
  { option: "freePassAwarded", label: "free pass" },
  { option: "penaltyAwarded", label: "Penalty" },
  { option: "saveAction", label: "Save" },
  { option: "cancelAction", label: "cancel" },
  { option: "shot", label: "shot" },
  { option: "actionType", label: "start new action" },
  { option: "steal", label: "steal" },
  { option: "outball", label: "outball" },
  { option: "whistle", label: "whistle" },
  { option: "resume", label: "start" },
  {
    option: "ballOver",
    label: "new attack",
  },
  { option: "deleteLastAction", label: "delete last" },
  {
    option: "startPeriod",
    label: "start period",
  },
  {
    option: "timeOut",
    label: "time-out",
  },
  {
    option: "substitution",
    label: "sub",
  },
  {
    option: "clockRunning",
    label: "clock running",
  },
  {
    option: "clockStopped",
    label: "clock stopped",
  },
  {
    option: "startMatch",
    label: "start match",
  },
  {
    option: "timeOutFinish",
    label: "end time-out",
  },
  { option: "forceSub", label: "enforced sub" },
];

export const getOptionLabel = (option) => {
  const optionObject = optionLabels.find((l) => l.option === option);
  return optionObject ? optionObject.label : option;
};

// const actionTypeLabels = [
//   { actionType: "freePass", label: "free-pass" },
//   { actionType: "penaltyShot", label: "penalty" },
//   { actionType: "forceSub", label: "forced sub" },
//   { actionType: "startMatch", label: "start match" },
//   { actionType: "startMatch", label: "start match" },
// ];
