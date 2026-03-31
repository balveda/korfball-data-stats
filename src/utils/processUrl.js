import { metaPlaylists, playersPlaylistObject } from "../data/playlists";
import { decisionsPlaylistObject } from "../data/playlists";
import {
  SET_SKIP_WHEN_STOPPED,
  SET_SHOW_VIDEO,
  SET_MATCH_VIDEO_START_TIME,
  SET_NAVIGATION_TYPE,
  SET_NAVIGATION_OFFSET,
} from "../hooks/videoStateTypes";
import { START_CUSTOM_PLAYLIST } from "../hooks/playlistTypes";
import {
  SET_MATCH_VIEW_MODE,
  SET_SELECTED_TAB_ID,
  SET_SHOW_TUTORIAL_MODE,
  SET_SELECTED_SUB_TAB_ID,
  SET_CAPTURE_MODE,
  SET_SCREENSHOT_MODE,
  SET_PAGE_MODE,
  HIDE_TOP_LEVEL_MATCH_TABS,
} from "../context/uiStateTypes";
import { UPDATE_CURRENT_ACTION_INDEX } from "../hooks/allActionsTypes";

const processUrl = ({
  searchParams,
  dispatchUiState,
  dispatchVideoState,
  dispatchPlaylistState,
  pageMode,
  actions,
  players,
  match,
  dispatchCurrentActionIndex,
}) => {
  const hideVideo = searchParams.get("hideVideo");
  const showTutorialMode = searchParams.get("showTutorialMode");
  const skipMode = searchParams.get("skipMode");
  const captureMode = searchParams.get("captureMode");
  const show = searchParams.get("show");
  const tags = searchParams.get("tags");
  const metaPlaylist = searchParams.get("metaPlaylist");
  const playerId = searchParams.get("playerId");
  const playerPlaylist = searchParams.get("playerPlaylist");
  const decisionsPlaylist = searchParams.get("decisionsPlaylist");
  dispatchUiState({ type: SET_PAGE_MODE, payload: { pageMode } });
  dispatchUiState({
    type: HIDE_TOP_LEVEL_MATCH_TABS,
    payload: {
      hideMatchPanelTopLevelTabs: false,
    },
  });

  if (
    Object.keys(Object.fromEntries(new URLSearchParams(searchParams))).length
  ) {
    if (hideVideo) {
      dispatchVideoState({ type: SET_SHOW_VIDEO, payload: { value: false } });
    }
    if (showTutorialMode === "true") {
      dispatchUiState({
        type: SET_SHOW_TUTORIAL_MODE,
        payload: { showVideo: true },
      });
    }
    if (skipMode === "true") {
      dispatchVideoState({
        type: SET_SKIP_WHEN_STOPPED,
        payload: { skipWhenClockStopped: true },
      });
    }
    if (captureMode === "enhance") {
      dispatchUiState({
        type: SET_CAPTURE_MODE,
        payload: { captureMode: "enhance" },
      });
      dispatchUiState({
        type: SET_SELECTED_TAB_ID,
        payload: { tabId: "enhance" },
      });
    }
    if (pageMode === "capture") {
      if (captureMode === "enhance") {
        dispatchUiState({
          type: SET_MATCH_VIEW_MODE,
          payload: { matchViewMode: "withSidePanel" },
        });
      } else {
        dispatchUiState({
          type: SET_MATCH_VIEW_MODE,
          payload: { matchViewMode: "onScreen" },
        });
      }
    }
    if (show === "screenshots") {
      dispatchUiState({
        type: SET_NAVIGATION_TYPE,
        payload: { currentNavigationType: "goals" },
      });
      dispatchUiState({
        type: SET_MATCH_VIEW_MODE,
        payload: { matchViewMode: "onScreen" },
      });
      dispatchUiState({
        type: SET_SCREENSHOT_MODE,
      });
      dispatchVideoState({
        type: SET_NAVIGATION_OFFSET,
        payload: { navigationOffset: 1.5 },
      });
    }
    // this set match video start time
    if (show === "viewStats") {
      const endOfMatchAction =
        actions && actions.length ? actions[actions.length - 1] : null;
      dispatchUiState({
        type: SET_SELECTED_SUB_TAB_ID,
        payload: {
          tabId: "stats",
          subTabId: "summary",
        },
      });
      dispatchVideoState({
        type: SET_MATCH_VIDEO_START_TIME,
        payload: {
          videoStartTime: endOfMatchAction
            ? endOfMatchAction.createdAt
            : match.matchVideoStartTime,
        },
      });
      dispatchCurrentActionIndex({
        type: UPDATE_CURRENT_ACTION_INDEX,
        payload: {
          value: endOfMatchAction ? endOfMatchAction.actionIndex : 0,
          source: "processUrlParameters",
        },
      });
    } else {
      let validPlaylist = false;
      const metaPlaylistObject = metaPlaylist
        ? metaPlaylists.find((p) => p.metaPlaylistType === metaPlaylist)
        : null;
      if (metaPlaylistObject) {
        dispatchUiState({
          type: SET_SELECTED_SUB_TAB_ID,
          payload: {
            tabId: "playlist",
            subTabId: metaPlaylistObject.playlistObject.playlistTab,
          },
        });
        dispatchPlaylistState({
          type: START_CUSTOM_PLAYLIST,
          payload: {
            allActions: actions,
            playlistObject: metaPlaylistObject.playlistObject,
          },
        });
        validPlaylist = true;
      } else {
        if (
          playerPlaylist &&
          playerId &&
          players.find((p) => p.playerId === playerId)
        ) {
          dispatchUiState({
            type: SET_SELECTED_SUB_TAB_ID,
            payload: {
              tabId: "playlist",
              subTabId: "players",
            },
          });
          dispatchPlaylistState({
            type: START_CUSTOM_PLAYLIST,
            payload: {
              allActions: actions,
              playlistObject: {
                ...playersPlaylistObject,
                selectedPlayerIds: [playerId],
                includeShotOutcomes:
                  playerPlaylist === "goals"
                    ? ["goal"]
                    : playersPlaylistObject.allIncludeShotOutcomes,
              },
            },
          });
          validPlaylist = true;
        }
        if (decisionsPlaylist) {
          dispatchUiState({
            type: SET_SELECTED_SUB_TAB_ID,
            payload: {
              tabId: "playlist",
              subTabId: "referee",
            },
          });
          dispatchPlaylistState({
            type: START_CUSTOM_PLAYLIST,
            payload: {
              allActions: actions,
              playlistObject: {
                ...decisionsPlaylistObject,
              },
            },
          });
          validPlaylist = true;
        }
        if (tags === "referee") {
          dispatchUiState({
            type: SET_SELECTED_SUB_TAB_ID,
            payload: {
              tagId: "tags",
              subTabId: "input",
            },
          });
        }
      }
      if (!validPlaylist) {
        // get action index from parsed search and find action and set match start time to createdAt - offset
        dispatchVideoState({
          type: SET_MATCH_VIDEO_START_TIME,
          payload: {
            videoStartTime:
              pageMode === "capture" &&
              actions &&
              actions.length &&
              actions[actions.length - 1].createdAt
                ? actions[actions.length - 1].createdAt
                : match.matchVideoStartTime,
          },
        });
      }
    }
  } else {
    // no parsed search
    if (pageMode === "capture") {
      dispatchUiState({
        type: SET_MATCH_VIEW_MODE,
        payload: { matchViewMode: "onScreen" },
      });
    }
    dispatchVideoState({
      type: SET_MATCH_VIDEO_START_TIME,
      payload: {
        videoStartTime:
          pageMode === "capture" &&
          actions &&
          actions.length &&
          actions[actions.length - 1].createdAt
            ? actions[actions.length - 1].createdAt
            : match.matchVideoStartTime,
      },
    });
  }
};

export default processUrl;
