import processUrl from './processUrl';
import { createFirstAction } from './wizzardFunctions';
import { nanoid } from 'nanoid';

import {
  SET_ACTIONS,
  UPDATE_CURRENT_ACTION_INDEX,
  SAVE_NEW_ACTION,
} from '../hooks/allActionsTypes';

import { SET_NAVIGATION_TYPE, SET_VIDEO_URL } from '../hooks/videoStateTypes';

import { SET_PLAYERS } from '../hooks/playersTypes';
import { SET_BASE_TEAMS } from '../hooks/teamsTypes';

const loadMatchDataAndProcess = ({
  dispatchUiState,
  dispatchVideoState,
  dispatchCurrentActionIndex,
  dispatchPlaylistState,
  response,
  pageMode,
  setPendingSubs,
  setMatch,
  dispatchPlayers,
  dispatchTeams,
  dispatchAllActions,
  searchParams,
  setCompetition,
}) => {
  processUrl({
    searchParams,
    pageMode,
    dispatchVideoState,
    dispatchUiState,
    dispatchPlaylistState,
    actions: response.actions,
    match: response.match,
    players: response.players,
    dispatchCurrentActionIndex,
  });
  if (pageMode === 'capture') {
    dispatchVideoState({
      type: SET_NAVIGATION_TYPE,
      payload: { currentNavigationType: 'seconds2' },
    });
    setPendingSubs(
      response.wkSubActions.map((a) => {
        a.actionId = nanoid();
        return a;
      }),
    );
  }
  const match = response.match;
  setMatch(match);
  dispatchPlayers({
    type: SET_PLAYERS,
    payload: {
      value: response.players,
    },
  });
  dispatchTeams({
    type: SET_BASE_TEAMS,
    payload: { value: response.teams },
  });
  setCompetition(response.competition);
  if (response.actions.length) {
    dispatchAllActions({
      type: SET_ACTIONS,
      payload: { value: response.actions },
    });
    if (pageMode === 'live') {
      dispatchCurrentActionIndex({
        type: UPDATE_CURRENT_ACTION_INDEX,
        payload: {
          value: response.actions.reduce(
            (acc, val) => (val.actionIndex > acc ? val.actionIndex : acc),
            0,
          ),
        },
      });
    } else {
      if (pageMode !== 'view') {
        dispatchCurrentActionIndex({
          type: UPDATE_CURRENT_ACTION_INDEX,
          payload: {
            value: response.actions[0].actionIndex,
          },
        });
      }
    }
  } else if (pageMode === 'capture' || pageMode === 'live') {
    dispatchAllActions({
      type: SAVE_NEW_ACTION,
      payload: {
        value: {
          ...createFirstAction({
            match: response.match,
            competition: response.competition,
          }),
        },
      },
    });
    dispatchCurrentActionIndex({
      type: UPDATE_CURRENT_ACTION_INDEX,
      payload: { value: 0, source: 'create first action' },
    });
  }
  if (response.match.videoURL) {
    dispatchVideoState({
      type: SET_VIDEO_URL,
      payload: {
        videoURL: response.match.videoURL,
        localVideo: false,
      },
    });
  }
};

export default loadMatchDataAndProcess;
