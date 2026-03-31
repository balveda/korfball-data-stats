import { client } from './api-client';
const API_URL = process.env.REACT_APP_SERVER_URL;

export const getDummyLiveCaptureMatchData = () => {
  return fetch(`${API_URL}/api/players/get-dummy-live-capture-data`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  }).then((res) => res.json());
};

export const getAllCommentators = () => {
  return fetch(`${API_URL}/api/commentators/getAllCommentators`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  }).then((res) => res.json());
};

export const addCommentator = ({ commentatorName }) => {
  return fetch(`${API_URL}/api/commentators/addCommentator`, {
    method: 'POST',
    body: JSON.stringify({ commentatorName }),
    headers: {
      'Content-Type': 'application/json',
    },
  }).then((res) => res.json());
};

export const saveMatchTag = ({ tag, accountId, token }) => {
  return fetch(`${API_URL}/api/liveTag/saveMatchTag`, {
    method: 'POST',
    body: JSON.stringify({ tag, accountId }),
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  }).then((res) => res.json());
};

export const saveTagOption = ({ tagOption, accountId, token }) => {
  return fetch(`${API_URL}/api/liveTag/saveTagOption`, {
    method: 'POST',
    body: JSON.stringify({ tagOption, accountId }),
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  }).then((res) => res.json());
};

export const deleteTagOption = ({ tagOption, accountId, token }) => {
  return fetch(`${API_URL}/api/liveTag/deleteTagOption`, {
    method: 'POST',
    body: JSON.stringify({ tagOption, accountId }),
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  }).then((res) => res.json());
};

export const saveAction = ({ action }) => {
  return fetch(`${API_URL}/api/saveMatchData/saveAction`, {
    method: 'POST',
    body: JSON.stringify(action),
    headers: { 'Content-Type': 'application/json' },
  }).then((res) => res.json());
};

export const deleteAction = ({ deleteActionId }) => {
  return fetch(`${API_URL}/api/saveMatchData/deleteAction`, {
    method: 'POST',
    body: JSON.stringify({
      actionId: deleteActionId,
    }),
    headers: { 'Content-Type': 'application/json' },
  }).then((res) => res.json());
};

export const saveWkTeam = ({ team }) => {
  return fetch(`${API_URL}/api/saveMatchData/saveWkTeam`, {
    method: 'POST',
    body: JSON.stringify(team),
    headers: { 'Content-Type': 'application/json' },
  }).then((res) => res.json());
};

export const saveCommentaryTeam = ({ team }) => {
  return fetch(`${API_URL}/api/commentary/saveCommentaryTeam`, {
    method: 'POST',
    body: JSON.stringify({ team }),
    headers: { 'Content-Type': 'application/json' },
  }).then((res) => res.json());
};

export const saveCommentaryPlayer = (player) => {
  return fetch(`${API_URL}/api/commentary/savePlayer`, {
    method: 'POST',
    body: JSON.stringify({ player }),
    headers: { 'Content-Type': 'application/json' },
  }).then((res) => res.json());
};

export const deleteCommentaryPlayer = (playerId) => {
  return fetch(`${API_URL}/api/commentary/deletePlayer`, {
    method: 'POST',
    body: JSON.stringify({ playerId }),
    headers: { 'Content-Type': 'application/json' },
  }).then((res) => res.json());
};

export const saveCommentaryMatch = ({ match }) => {
  return fetch(`${API_URL}/api/commentary/saveMatch`, {
    method: 'POST',
    body: JSON.stringify(match),
    headers: { 'Content-Type': 'application/json' },
  }).then((res) => res.json());
};

export const saveTeam = ({ team }) => {
  return fetch(`${API_URL}/api/saveMatchData/saveTeam`, {
    method: 'POST',
    body: JSON.stringify(team),
    headers: { 'Content-Type': 'application/json' },
  }).then((res) => res.json());
};

export const saveMatch = ({ match }) => {
  return fetch(`${API_URL}/api/saveMatchData/saveMatch`, {
    method: 'POST',
    body: JSON.stringify(match),
    headers: { 'Content-Type': 'application/json' },
  }).then((res) => res.json());
};

export const saveCompetition = async ({ competition, token }) => {
  try {
    return fetch(`${API_URL}/api/dashboard/saveCompetition`, {
      method: 'POST',
      body: JSON.stringify({ competition }),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((response) => {
        return response;
      });
  } catch (err) {
    return { error: err.message };
  }
};

export const savePlayer = ({ player }) => {
  return fetch(`${API_URL}/api/saveMatchData/savePlayer`, {
    method: 'POST',
    body: JSON.stringify(player),
    headers: { 'Content-Type': 'application/json' },
  }).then((res) => res.json());
};

export const getManualCommentaryMatch = async ({ matchId }) => {
  return fetch(`${API_URL}/api/commentary/get-manual-match/${matchId}`, {
    method: 'get',
    headers: { 'Content-Type': 'application/json' },
  })
    .then((res) => res.json())
    .then((response) => {
      return response;
    });
};

export const processTaggedMatchData = ({ matchId, token }) => {
  return fetch(
    `${API_URL}/api/saveMatchData/process-data-after-match-complete`,
    {
      method: 'POST',
      body: JSON.stringify({ matchId }),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    },
  )
    .then((res) => res.json())
    .then((response) => {
      return response;
    });
};

export const setMatchPlayGoldenGoal = ({ matchId, playGoldenGoal }) => {
  return fetch(`${API_URL}/api/saveMatchData/set-match-play-golden-goal`, {
    method: 'POST',
    body: JSON.stringify({ matchId, playGoldenGoal }),
    headers: {
      'Content-Type': 'application/json',
    },
  })
    .then((res) => res.json())
    .then((response) => {
      return response;
    });
};

export const setMatchHasMatchImage = ({ matchId, hasMatchImage }) => {
  return fetch(`${API_URL}/api/saveMatchData/set-match-has-match-image`, {
    method: 'POST',
    body: JSON.stringify({ matchId, hasMatchImage }),
    headers: {
      'Content-Type': 'application/json',
    },
  })
    .then((res) => res.json())
    .then((response) => {
      return response;
    });
};

export const createCommentaryMatchForCompetition = async ({
  homeTeam,
  awayTeam,
  competitionName,
  token,
  navigate,
}) => {
  if (homeTeam && awayTeam) {
    return fetch(
      `${API_URL}/api/commentary/createCommentaryMatchForCompetition`,
      {
        method: 'POST',
        body: JSON.stringify({
          teams: [homeTeam, awayTeam],
          competitionName,
        }),
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      },
      token,
    )
      .then((res) => res.json())
      .then(
        (result) => {
          if (result.matchId) {
            navigate(`/manual-commentary-match/${result.matchId}`);
          }
        },
        (error) => {
          console.warn('error', error);
        },
      );
  }
};

export const createCommentaryMatchFromPasteData = async ({
  isAuthenticated,
  token,
  importedMatch,
  importedPlayers,
  importedTeams,
  navigate,
}) => {
  fetch(
    `${API_URL}/api/commentary/createCommentaryMatchFromPasteData${
      !isAuthenticated ? 'Public' : ''
    }`,
    {
      method: 'POST',
      body: JSON.stringify({
        match: importedMatch,
        players: importedPlayers,
        teams: importedTeams,
      }),
      headers: isAuthenticated
        ? {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          }
        : {
            'Content-Type': 'application/json',
          },
    },
  )
    .then((res) => res.json())
    .then(
      (result) => {
        if (result.matchId) {
          navigate(`/manual-commentary-match/${result.matchId}`);
        }
      },
      (error) => {
        console.warn('error', error);
      },
    );
};

export const createMatchFromPasteData = async ({
  isAuthenticated,
  token,
  importedMatch,
  importedPlayers,
  importedTeams,
  navigate,
}) => {
  fetch(
    `${API_URL}/api/captureNewMatch/createWkDataFromPasteData${
      !isAuthenticated ? 'Public' : ''
    }`,
    {
      method: 'POST',
      body: JSON.stringify({
        match: importedMatch,
        players: importedPlayers,
        teams: importedTeams,
      }),
      headers: isAuthenticated
        ? {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          }
        : {
            'Content-Type': 'application/json',
          },
    },
  )
    .then((res) => res.json())
    .then(
      (result) => {
        if (result.matchId) {
          navigate(`/match-capture/${result.matchId}`);
        }
      },
      (error) => {
        console.warn('error', error);
      },
    );
};

export const cloneCommentaryMatch = async ({
  matchId,
  getAccessTokenSilently,
  navigate,
}) => {
  const token = await getAccessTokenSilently();
  return client(
    `/api/commentary/cloneCommentaryMatch/${matchId}`,
    { method: 'POST' },
    token,
  ).then((data) => {
    navigate(`/manual-commentary-match/${data.matchId}`);
  });
};

export const deleteCommentaryMatch = async ({
  matchId,
  getAccessTokenSilently,
  setMatches,
}) => {
  const token = await getAccessTokenSilently();
  return client(
    `/api/commentary/deleteCommentaryMatch/${matchId}`,
    { method: 'POST' },
    token,
  ).then((data) => {
    if (data.matchId === matchId) {
      setMatches((state) => [...state.filter((m) => m.matchId !== matchId)]);
    }
  });
};

export const importWkCompetition = async ({ competitionId }) => {
  return client(`/api/dashboard/import-wk-competition`, {
    method: 'POST',
    body: JSON.stringify({ competitionId }),
  });
};

export const getApiCompetitions = async () => {
  return client(`/api/dashboard/getApiCompetitions`, {
    method: 'POST',
  });
};

export const createVideoShort = async ({
  actions,
  players,
  teams,
  settings,
  matches,
  competitions,
}) => {
  return fetch(`${API_URL}/api/videoShorts/create`, {
    method: 'POST',
    body: JSON.stringify({
      actions,
      players,
      teams,
      settings,
      matches,
      competitions,
    }),
    headers: {
      'Content-Type': 'application/json',
    },
  })
    .then((res) => res.json())
    .then(
      (result) => {
        return result;
      },
      (error) => {
        console.warn('error', error);
      },
    );
};

export const saveVideoShortAction = async ({ action }) => {
  return fetch(`${API_URL}/api/videoShorts/saveVideoAction`, {
    method: 'POST',
    body: JSON.stringify({
      action,
    }),
    headers: {
      'Content-Type': 'application/json',
    },
  })
    .then((res) => res.json())
    .then(
      (result) => {
        return result;
      },
      (error) => {
        console.warn('error', error);
      },
    );
};

export const getWkApiMatch = async ({
  matchId,
  competitionId,
  seniorInternationalMatch,
}) => {
  return fetch(`${API_URL}/api/import-wk-api-data/get-api-match`, {
    method: 'POST',
    body: JSON.stringify({ matchId, competitionId, seniorInternationalMatch }),
    headers: { 'Content-Type': 'application/json' },
  })
    .then((res) => res.json())
    .then((response) => {
      return response;
    });
};

// new
export const importWkApiMatch = async ({
  matchId,
  competitionId,
  seniorInternationalMatch,
}) => {
  const res = await fetch(
    `${API_URL}/api/import-wk-api-data/import-api-match`,
    {
      method: 'POST',
      body: JSON.stringify({
        matchId,
        competitionId,
        seniorInternationalMatch,
      }),
      headers: { 'Content-Type': 'application/json' },
    },
  )
    .then((res) => res.json())
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response}`);
      }
      console.log({ response });
      return response;
    });
  console.log('fetch response', res);
  return res;
};

// new
export const updateCompetitionSummary = async ({ competitionId }) => {
  return fetch(`${API_URL}/api/import-wk-api-data/update-competition-summary`, {
    method: 'post',
    body: JSON.stringify({ competitionId }),
    headers: { 'Content-Type': 'application/json' },
  })
    .then((res) => res.json())
    .then((response) => {
      return response;
    });
};

export const getCommentaryMatchWkData = ({ matchId }) => {
  try {
    return fetch(`/api/commentary/wkMatchCommentaryData/${matchId}`).then(
      (response) => {
        if (!response.ok) {
          throw new Error(`Network response was not ok: ${response.status}`);
        }
        return response.json();
      },
    );
  } catch (err) {
    return { error: err.message };
  }
};

export const getTaggedMatchId = ({ wkMatchId }) => {
  try {
    return fetch(`/api/match/get-tagged-matchId`, {
      method: 'POST',
      body: JSON.stringify({ wkMatchId }),
      headers: {
        'Content-Type': 'application/json',
      },
    }).then((response) => {
      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.status}`);
      }
      return response.json();
    });
  } catch (err) {
    return { error: err.message };
  }
};

export const getLiveMatchData = ({ matchId, currentActionObject }) => {
  try {
    return fetch(`/api/match/get-live-match-data`, {
      method: 'POST',
      body: JSON.stringify({ matchId, currentActionObject }),
      headers: {
        'Content-Type': 'application/json',
      },
    }).then((response) => {
      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.status}`);
      }
      return response.json();
    });
  } catch (err) {
    return { error: err.message };
  }
};

export const getCompetitionMatchIdsAndDeleteChanged = ({ competitionId }) => {
  try {
    return fetch(
      `/api/import-wk-api-data/get-new-competition-matchIds-and-delete-changed`,
      {
        method: 'POST',
        body: JSON.stringify({ competitionId }),
        headers: {
          'Content-Type': 'application/json',
        },
      },
    ).then((response) => {
      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.status}`);
      }
      return response.json();
    });
  } catch (err) {
    return { error: err.message };
  }
};
