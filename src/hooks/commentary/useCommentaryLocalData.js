import { useReducer, useEffect } from 'react';

import { useLocalStorageState } from '../useLocalStorage';

import { sortPlayers } from '../../utils/commentaryHelperFunctions';

import {
  INITIAL_SHOW_GENDER_ICON,
  INITIAL_SHOW_TEAM_COLOURS,
  INITIAL_SHOW_TEAM_LOGOS,
  INITIAL_SHOW_NOTIFICATIONS,
  INITIAL_NOTIFICATION_BACKGROUND_COLOUR,
  INITIAL_NOTIFICATION_TEXT_COLOUR,
} from '../../data/commentaryConstants';

import {
  SAVE_TEAM,
  SAVE_PLAYER_NAME_TO_LOCAL,
  SAVE_MANUAL_PLAYER_NAME_AND_NUMBER_TO_LOCAL,
  SET_SHOW_GENDER_ICONS,
  SET_SHOW_TEAM_LOGOS,
  CREATE_MATCH,
  SAVE_MANUAL_GOAL,
  DELETE_MANUAL_GOAL,
  SAVE_SORT_OBJECT,
  SORT_PLAYERS,
  SAVE_SUB_ACTION,
  SAVE_ALL_PLAYERS,
  ADD_TEAM_GOAL,
  DELETE_TEAM_GOAL,
  DELETE_COMMENTARY_MATCH,
  SHOW_TEAM_COLOURS,
  SET_SHOW_NOTIFICATIONS,
  SET_NOTIFICATION_COLOURS,
} from './commentaryDataTypes';

export function useCommentaryLocalData({
  localKey,
  initialState = {
    teams: [],
    players: [],
    manualMatches: [],
    showGenderIcons: INITIAL_SHOW_GENDER_ICON,
    showTeamLogos: INITIAL_SHOW_TEAM_LOGOS,
    showTeamColours: INITIAL_SHOW_TEAM_COLOURS,
    showNotifications: INITIAL_SHOW_NOTIFICATIONS,
    currentPlayersSortObject: { first: 'playerGender', sortId: 1 },
    notificationBackgroundColour: INITIAL_NOTIFICATION_BACKGROUND_COLOUR,
    notificationTextColour: INITIAL_NOTIFICATION_TEXT_COLOUR,
  },
}) {
  const [localCommentaryData, setLocalCommentaryData] = useLocalStorageState(
    localKey,
    initialState,
  );

  const [commentaryData, dispatchCommentaryData] = useReducer(
    reducer,
    localCommentaryData
      ? { ...initialState, ...localCommentaryData }
      : {
          ...initialState,
        },
  );
  function reducer(commentaryData, action) {
    switch (action.type) {
      case SET_NOTIFICATION_COLOURS: {
        return {
          ...commentaryData,
          notificationTextColour: action.payload.notificationTextColour,
          notificationBackgroundColour:
            action.payload.notificationBackgroundColour,
        };
      }
      case SET_SHOW_NOTIFICATIONS: {
        return {
          ...commentaryData,
          showNotifications: action.payload.showNotifications,
        };
      }
      case ADD_TEAM_GOAL: {
        const shouldAddTeamGoal = commentaryData.manualMatches.reduce(
          (acc, val) => {
            return val.matchId === action.payload.actionId &&
              !!val.actions.find((a) => a.actionId === action.payload.actionId)
              ? false
              : acc;
          },
          true,
        );
        return shouldAddTeamGoal
          ? {
              ...commentaryData,
              manualMatches: [
                ...commentaryData.manualMatches.map((match) => {
                  return action.payload.matchId === match.matchId
                    ? {
                        ...match,
                        actions: [
                          ...match.actions,
                          {
                            goal: 1,
                            teamId: action.payload.teamId,
                            actionId: action.payload.actionId,
                            playerId: null,
                            matchId: action.payload.matchId,
                          },
                        ],
                      }
                    : match;
                }),
              ],
            }
          : commentaryData;
      }
      case DELETE_TEAM_GOAL: {
        return {
          ...commentaryData,
          manualMatches: [
            ...commentaryData.manualMatches.map((match) => {
              return action.payload.matchId === match.matchId
                ? {
                    ...match,
                    actions: [
                      ...match.actions.filter(
                        (a) => a.actionId !== action.payload.actionId,
                      ),
                    ],
                  }
                : match;
            }),
          ],
        };
      }
      case SAVE_ALL_PLAYERS:
        return {
          ...commentaryData,
          manualMatches: [
            ...commentaryData.manualMatches.map((match) => {
              return match.matchId === action.payload.matchId
                ? { ...match, players: [...action.payload.players] }
                : match;
            }),
          ],
        };
      case SORT_PLAYERS: {
        const matchPlayers = commentaryData.manualMatches.reduce((acc, val) => {
          return val.matchId === action.payload.matchId ? val.players : acc;
        }, []);
        return {
          ...commentaryData,
          manualMatches: [
            ...commentaryData.manualMatches.map((match) => {
              return match.matchId === action.payload.matchId
                ? {
                    ...match,
                    players: sortPlayers({
                      players: [...matchPlayers],
                      sortObject: commentaryData.currentPlayersSortObject,
                    }),
                  }
                : match;
            }),
          ],
        };
      }
      case SAVE_SORT_OBJECT:
        return {
          ...commentaryData,
          currentPlayersSortObject: action.payload.sortObject,
        };
      case SAVE_TEAM: {
        const teamObject = action.payload;
        if (commentaryData.teams.find((t) => t.teamId === teamObject.teamId)) {
          return {
            ...commentaryData,
            teams: [
              ...commentaryData.teams.map((team) => {
                if (team.teamId === teamObject.teamId) {
                  if (teamObject.colour) {
                    team.colour = teamObject.colour;
                  }
                  if (teamObject.teamName) {
                    team.teamName = teamObject.teamName;
                  }
                  if (teamObject.textColour) {
                    team.textColour = teamObject.textColour;
                  }
                }
                return team;
              }),
            ],
          };
        } else {
          return {
            ...commentaryData,
            teams: [
              ...commentaryData.teams,
              {
                teamId: teamObject.teamId,
                colour: teamObject.colour,
                textColour: teamObject.textColour,
                teamName: teamObject.teamName,
              },
            ],
          };
        }
      }
      case SAVE_MANUAL_PLAYER_NAME_AND_NUMBER_TO_LOCAL: {
        const playerObject = action.payload;

        return {
          ...commentaryData,
          manualMatches: [
            ...commentaryData.manualMatches.map((match) => {
              if (match.matchId === playerObject.matchId) {
                return {
                  ...match,
                  players: [
                    ...match.players.filter(
                      (p) => p.playerId !== playerObject.playerId,
                    ),
                    playerObject,
                  ],
                };
              } else {
                return match;
              }
            }),
          ],
        };
      }
      case SAVE_PLAYER_NAME_TO_LOCAL: {
        const playerObject = action.payload;
        if (
          commentaryData.players.find(
            (p) => p.playerId === playerObject.playerId,
          )
        ) {
          return {
            ...commentaryData,
            players: [
              ...commentaryData.players.map((player) => {
                if (player.playerId === playerObject.playerId) {
                  player.playerName = playerObject.playerName;
                }
                return player;
              }),
            ],
          };
        } else {
          return {
            ...commentaryData,
            players: [...commentaryData.players, playerObject],
          };
        }
      }
      case SET_SHOW_GENDER_ICONS:
        return { ...commentaryData, showGenderIcons: action.payload };
      case SHOW_TEAM_COLOURS:
        return { ...commentaryData, showTeamColours: action.payload };
      case SET_SHOW_TEAM_LOGOS:
        return { ...commentaryData, showTeamLogos: action.payload };
      case CREATE_MATCH: {
        const matchId = action.payload.matchId;
        const teams = action.payload.teams.map((t) => {
          return { teamId: t.teamId, score: 0 };
        });
        const shouldAddMatch = !commentaryData.manualMatches.find(
          (m) => m.matchId === matchId,
        );
        const matches = shouldAddMatch
          ? [
              ...commentaryData.manualMatches,
              { matchId, actions: [], players: [], teams },
            ]
          : [...commentaryData.manualMatches];
        return {
          ...commentaryData,
          manualMatches: matches,
        };
      }
      case SAVE_SUB_ACTION: {
        const shouldSaveSub = commentaryData.manualMatches.reduce(
          (acc, val) => {
            return val.matchId === action.payload.subAction.matchId &&
              !!val.actions.find(
                (a) => a.actionId === action.payload.subAction.actionId,
              )
              ? false
              : acc;
          },
          true,
        );
        return shouldSaveSub
          ? {
              ...commentaryData,
              manualMatches: [
                ...commentaryData.manualMatches.map((match) => {
                  return action.payload.subAction.matchId === match.matchId
                    ? {
                        ...match,
                        actions: [
                          ...match.actions,
                          {
                            ...action.payload.subAction,
                          },
                        ],
                      }
                    : match;
                }),
              ],
            }
          : { ...commentaryData };
      }
      case SAVE_MANUAL_GOAL: {
        const actionMatchId = action.payload.goalAction.matchId;
        const shouldSaveGoal = commentaryData.manualMatches.reduce(
          (acc, val) => {
            return val.matchId === actionMatchId &&
              !!val.actions.find(
                (a) => a.actionId === action.payload.goalAction.actionId,
              )
              ? false
              : acc;
          },
          true,
        );
        return shouldSaveGoal
          ? {
              ...commentaryData,
              manualMatches: [
                ...commentaryData.manualMatches.map((match) => {
                  return actionMatchId === match.matchId
                    ? {
                        ...match,
                        actions: [
                          ...match.actions,
                          {
                            ...action.payload.goalAction,
                          },
                        ],
                      }
                    : match;
                }),
              ],
            }
          : commentaryData;
      }
      case DELETE_MANUAL_GOAL:
        return {
          ...commentaryData,
          manualMatches: [
            ...commentaryData.manualMatches.map((match) => {
              match.actions = [
                ...match.actions.filter(
                  (a) => a.actionId !== action.payload.actionId,
                ),
              ];
              return match;
            }),
          ],
        };
      case DELETE_COMMENTARY_MATCH:
        return {
          ...commentaryData,
          manualMatches: [
            ...commentaryData.manualMatches.filter(
              (m) => m.matchId !== action.payload.deleteMatchId,
            ),
          ],
        };
      default:
        console.warn('UNKNOWN COMMENTARY REDUCER TYPE', action.type);
        return commentaryData;
    }
  }

  useEffect(() => {
    setLocalCommentaryData(commentaryData);
  }, [commentaryData, setLocalCommentaryData]);

  return [localCommentaryData, dispatchCommentaryData];
}
