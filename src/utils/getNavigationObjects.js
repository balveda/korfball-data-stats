import {
  PREVIOUS_SHOT,
  NEXT_SHOT,
  PREVIOUS_GOAL,
  NEXT_GOAL,
  PREVIOUS_ATTACK,
  NEXT_ATTACK,
} from "../hooks/videoStateTypes";

export const navigationObjects = [
  {
    type: "seconds0.5",
    label: "1/2s",
    icons: ["back1", "skip1"],
    timeNavigation: true,
    values: [-0.5, 0.5],
    iconType: "arrow",
    showInCaptureMode: true,
  },
  {
    type: "seconds1",
    label: "1s",
    icons: ["back1", "skip1"],
    timeNavigation: true,
    values: [-1, 1],
    iconType: "arrow",
    showInCaptureMode: true,
  },
  {
    type: "seconds2",
    label: "2s",
    icons: ["back2", "skip2"],
    timeNavigation: true,
    values: [-2, 2],
    iconType: "arrow",
    showInCaptureMode: true,
    showInViewMode: true,
  },
  {
    type: "seconds5",
    label: "5s",
    icons: ["back5", "skip5"],
    timeNavigation: true,
    values: [-5, 5],
    iconType: "arrow",
    showInCaptureMode: true,
    showInViewMode: true,
  },
  {
    type: "seconds10",
    label: "10s",
    icons: ["back10", "skip10"],
    timeNavigation: true,
    values: [-10, 10],
    iconType: "arrow",
    showInCaptureMode: false,
    showInViewMode: true,
  },
  {
    type: "seconds60",
    label: "1m",
    icons: ["back60", "skip60"],
    timeNavigation: true,
    values: [-60, 60],
    iconType: "arrow",
    showInCaptureMode: true,
    showInViewMode: true,
  },
  {
    type: "seconds300",
    label: "5m",
    icons: ["back300", "skip300"],
    timeNavigation: true,
    values: [-300, 300],
    iconType: "arrow",
    showInCaptureMode: true,
  },
  {
    type: "attacks",
    label: "attacks",
    labels: ["last attack", "next attack"],
    commandTypes: [PREVIOUS_ATTACK, NEXT_ATTACK],
    iconType: "skip",
    showActiveTeam: true,
    showInViewMode: true,
    buttonText: "next attack",
  },
  {
    type: "shots",
    label: "shots",
    labels: ["last shot", "next shot"],
    commandTypes: [PREVIOUS_SHOT, NEXT_SHOT],
    iconType: "skip",
    showActiveTeam: true,
    showInViewMode: true,
    buttonText: "next shot",
  },
  {
    type: "goals",
    label: "goals",
    labels: ["last goal", "next goal"],
    commandTypes: [PREVIOUS_GOAL, NEXT_GOAL],
    iconType: "skip",
    showActiveTeam: true,
    showInViewMode: true,
    buttonText: "next goal",
  },
];

export const getNavigationObjects = (pageMode) => {
  return navigationObjects.filter(
    (t) =>
      (pageMode === "capture" && t.showInCaptureMode) ||
      (pageMode === "view" && t.showInViewMode)
  );
};
