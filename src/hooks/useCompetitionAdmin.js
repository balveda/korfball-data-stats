import { useReducer, useState, useEffect } from 'react';
import {
  SET_COMPETITION_AND_COMPARE,
  SET_COMPETITIONS_AND_COMPARE,
  SET_GET_API_COMPETITION,
  REMOVE_MATCHIDS_FROM_MATCHES,
  SET_CHECK_FOR_NEW_COMPETITONS,
  SET_COMPETITION_TO_COMPETITONS,
  SET_MATCH_TO_UPDATED_MATCHES,
  SET_MATCHIDS_TO_UPDATE,
} from './useCompetitionAdminTypes';

import { useAsync } from './useAsync';
import {
  getCompetitionAndCompetitionMatchesFromApi,
  getRecentCompetitionsFromWorldKorfballApi,
} from '../api/wkApiFunctions';
import {
  updateCompetitionSummary,
  getCompetitionMatchIdsAndDeleteChanged,
  importWkApiMatch,
  importWkCompetition,
} from '../api/apiFunctions';

const competitionReducer = (state, action) => {
  switch (action.type) {
    case SET_MATCHIDS_TO_UPDATE: {
      return {
        ...state,
        forceUpdateMatchIds: action.payload.forceUpdateMatchIds,
      };
    }
    case SET_MATCH_TO_UPDATED_MATCHES: {
      return {
        ...state,
        updatedMatches: [
          ...state.updatedMatches.filter(
            (m) => m.matchId !== action.payload.match.matchId,
          ),
          action.payload.match,
        ],
      };
    }
    case SET_COMPETITION_TO_COMPETITONS: {
      return {
        ...state,
        competitions: [
          ...state.competitions.filter(
            (c) => c.competitionId !== action.payload.competition.competitionId,
          ),
          action.payload.competition,
        ],
      };
    }
    case SET_CHECK_FOR_NEW_COMPETITONS: {
      return { ...state, checkForNewCompetitions: action.payload };
    }
    case SET_GET_API_COMPETITION: {
      return { ...state, getApiCompetitionAndMatches: action.payload };
    }
    case SET_COMPETITIONS_AND_COMPARE: {
      return {
        ...state,
        competitions: action.payload.competitions,
        checkForNewCompetitions: true,
      };
    }
    case SET_COMPETITION_AND_COMPARE: {
      return {
        ...state,
        competition: action.payload.competition,
        matches: action.payload.matches,
        getApiCompetitionAndMatches: true,
      };
    }
    case REMOVE_MATCHIDS_FROM_MATCHES: {
      return {
        ...state,
        matches: state.matches.filter(
          (m) => !action.payload.removeMatchIds.includes(m.matchId),
        ),
      };
    }
  }
};

const compareArrays = (arr1, arr2) => {
  const arr1Diff = arr1.filter((element) => !arr2.includes(element));
  const arr2Diff = arr2.filter((element) => !arr1.includes(element));
  return arr1Diff.length === 0 && arr2Diff.length === 0;
};

const shouldUpdateCompetition = ({ competition, apiCompetition }) => {
  const competitionRankingAndGames = competition.competitionRanking.reduce(
    (acc, val) => acc + val.games + val.ranking,
    0,
  );

  const apiRankingAndGames = apiCompetition.competition_ranking.reduce(
    (acc, val) => acc + val.games + val.ranking,
    0,
  );
  return competitionRankingAndGames !== apiRankingAndGames;
};

const compareMatches = ({ matches, apiMatches }) => {
  const apiMatchIds = apiMatches.map((m) => m.match_id);
  const matchIds = matches.map((m) => m.matchId);
  const completedApiMatchIds = apiMatches
    .filter((m) => m.finished)
    .map((m) => m.match_id);
  const uncompletedMatchIds = matches
    .filter((m) => !m.endMatchProcessedWkData)
    .map((m) => m.matchId);
  const missingMatchIdsToImport = apiMatchIds.filter(
    (m) => !matchIds.includes(m),
  );
  const matchIdsToDelete = matchIds.filter((m) => !apiMatchIds.includes(m));
  const matchIdsToImport = [
    ...missingMatchIdsToImport,
    ...completedApiMatchIds.filter((m) => uncompletedMatchIds.includes(m)),
  ];
  return { matchIdsToDelete, matchIdsToImport };
};

const compareCompetitions = ({ competitions, apiCompetitions }) => {
  const competitionIds = competitions.map((c) => c.competitionId);
  const competitionIdsToImport = apiCompetitions
    .filter((c) => !competitionIds.includes(c.ID))
    .map((c) => c.ID);
  return { competitionIdsToImport };
};

const createMessage = (props) => {
  return { ...props, time: Date.now() };
};

const API_DELAY = 10000;

function delay() {
  return new Promise((resolve) => setTimeout(resolve, API_DELAY));
}

const useCompetitionAdmin = () => {
  const { run: runGetApiCompetitionAndMatches } = useAsync();
  const { run: runGetNewCompetitions } = useAsync();
  const { run: runUpdateCompetition } = useAsync();
  const { run: runImportCompetition } = useAsync();
  const { run: runFlagDeleteServerMatches } = useAsync();
  const { run: runImportApiMatch } = useAsync();
  const [updateStatus, setUpdateStatus] = useState('idle');
  const [messages, setMessages] = useState([]);

  const [competitionAdmin, dispatchCompetitionAdmin] = useReducer(
    competitionReducer,
    {
      forceUpdateMatchIds: [],
      updatedMatches: [],
      getApiCompetitionAndMatches: false,
      checkForNewCompetitions: false,
    },
  );

  // check for new competitions
  useEffect(() => {
    if (competitionAdmin.checkForNewCompetitions) {
      dispatchCompetitionAdmin({
        type: SET_CHECK_FOR_NEW_COMPETITONS,
        payload: false,
      });
      setUpdateStatus('updating');
      runGetNewCompetitions(getRecentCompetitionsFromWorldKorfballApi()).then(
        (result) => {
          const { competitionIdsToImport } = compareCompetitions({
            competitions: competitionAdmin.competitions,
            apiCompetitions: result,
          });
          const promises = [];
          for (const competitionId of competitionIdsToImport) {
            setMessages((previousMessages) => [
              ...previousMessages,
              createMessage({
                type: 'action',
                status: 'good',
                text: `Importing competitionId ${competitionId}`,
              }),
            ]);
            const promise = runImportCompetition(
              importWkCompetition({ competitionId }),
            ).then((result) => {
              dispatchCompetitionAdmin({
                type: SET_COMPETITION_TO_COMPETITONS,
                payload: { competition: result.competition },
              });
            });
            promises.push(promise);
          }
          Promise.all(promises)
            .then(() => {
              setMessages((previousMessages) => [
                ...previousMessages,
                createMessage({
                  type: 'result',
                  status: 'good',
                  text: `Completed check for new competitions`,
                }),
              ]);
              setUpdateStatus('success');
            })
            .catch((error) => {
              setUpdateStatus('error');
              createMessage({
                type: 'result',
                status: 'bad',
                text: `Error comparing competition with api competition: ${JSON.stringify(
                  error,
                )}`,
              });
            });
        },
      );
    }
  }, [
    competitionAdmin.checkForNewCompetitions,
    competitionAdmin.competitions,
    runGetNewCompetitions,
    runImportCompetition,
  ]);

  // force matchIds update
  useEffect(() => {
    if (
      competitionAdmin.competition &&
      competitionAdmin.forceUpdateMatchIds.length
    ) {
      setUpdateStatus('updating');
      dispatchCompetitionAdmin({
        type: SET_MATCHIDS_TO_UPDATE,
        payload: { forceUpdateMatchIds: [] },
      });
      setMessages((previousMessages) => [
        ...previousMessages,
        createMessage({
          type: 'action',
          status: 'good',
          text: `Starting force matchIds import ${JSON.stringify(
            competitionAdmin.forceUpdateMatchIds,
          )}`,
        }),
      ]);
      const { competitionId, seniorInternationalCompetition } =
        competitionAdmin.competition;
      const promises = [];

      for (const matchId of competitionAdmin.forceUpdateMatchIds) {
        const matchPromise = runImportApiMatch(
          importWkApiMatch({
            matchId,
            competitionId,
            seniorInternationalMatch: seniorInternationalCompetition,
          }),
        ).then(async (result) => {
          setMessages((previousMessages) => [
            ...previousMessages,
            createMessage({
              type: 'result',
              status: 'good',
              text: `Successfully imported matchId: ${result?.match?.matchId} ${result?.match?.gameName}`,
            }),
          ]);
        });

        promises.push(matchPromise);
      }
      Promise.all(
        promises.map(async (promise) => {
          await delay();
          return promise;
        }),
      )
        .then(() => {
          setUpdateStatus('success');
          setMessages((previousMessages) => [
            ...previousMessages,
            createMessage({
              type: 'result',
              status: 'good',
              text: `Completed force matchIds update`,
            }),
          ]);
        })
        .catch((error) => {
          setUpdateStatus('error');
          createMessage({
            type: 'error',
            status: 'bad',
            text: `Error force matchIds update: ${JSON.stringify(error)}`,
          });
        });
    }
  }, [
    competitionAdmin,
    runFlagDeleteServerMatches,
    runGetApiCompetitionAndMatches,
    runImportApiMatch,
    runUpdateCompetition,
  ]);

  //update competition and check matches
  useEffect(() => {
    if (
      competitionAdmin.competition &&
      competitionAdmin.getApiCompetitionAndMatches
    ) {
      setUpdateStatus('updating');
      runGetApiCompetitionAndMatches(
        getCompetitionAndCompetitionMatchesFromApi({
          competitionId: competitionAdmin.competition.competitionId,
        }),
      ).then(async (result) => {
        const promises = [];
        const apiCompetitionArray = await result.apiCompetitionArray;
        const apiCompetition = apiCompetitionArray[0];
        const apiMatches = await result.apiMatches;
        const { competition, matches } = competitionAdmin;
        const { competitionId, seniorInternationalCompetition } = competition;
        const shouldSaveCompetition = shouldUpdateCompetition({
          apiCompetition,
          competition: competition,
        });
        if (shouldSaveCompetition) {
          setMessages((previousMessages) => [
            ...previousMessages,
            createMessage({
              type: 'action',
              status: 'good',
              text: `Updating competition: ${competition.competitionTitle}`,
            }),
          ]);
          const updateCompetitionPromise = runUpdateCompetition(
            updateCompetitionSummary({
              competitionId,
            }),
          );

          promises.push(updateCompetitionPromise);
        }
        const { matchIdsToDelete, matchIdsToImport } = compareMatches({
          matches,
          apiMatches,
        });
        if (matchIdsToDelete.length) {
          setMessages((previousMessages) => [
            ...previousMessages,
            createMessage({
              type: 'action',
              status: 'good',
              text: `Flagging for deletion ${
                matchIdsToDelete.length
              } matches: ${matchIdsToDelete.map((m) => m)}`,
            }),
          ]);
          const deletePromise = runFlagDeleteServerMatches(
            getCompetitionMatchIdsAndDeleteChanged({
              competitionId,
            }),
          ).then((result) => {
            const compareRemovedMatchIds = compareArrays(
              result.matchIdsOfDeletedData,
              matchIdsToDelete,
            );
            console.log('delete', matchIdsToDelete);
            if (!compareRemovedMatchIds) {
              createMessage({
                type: 'error',
                status: 'bad',
                text: `Problem: matchIdsToDelete does not match returned matchIdsOfDeletedData: ${JSON.stringify(
                  matchIdsToDelete,
                )} - ${JSON.stringify(result.matchIdsOfDeletedData)}`,
              });
            } else {
              dispatchCompetitionAdmin({
                type: REMOVE_MATCHIDS_FROM_MATCHES,
                payload: { removeMatchIds: matchIdsToDelete },
              });
            }
          });

          promises.push(deletePromise);
        }
        for (const matchId of matchIdsToImport) {
          console.log({ matchId });
          const matchPromise = runImportApiMatch(
            importWkApiMatch({
              matchId,
              competitionId,
              seniorInternationalMatch: seniorInternationalCompetition,
            }),
          ).then((result) => {
            console.log(result);
            dispatchCompetitionAdmin({
              type: SET_MATCH_TO_UPDATED_MATCHES,
              payload: { match: result },
            });
            setMessages((previousMessages) => [
              ...previousMessages,
              createMessage({
                type: 'result',
                status: 'good',
                text: `Successfully imported matchId: ${result.match?.matchId} ${result.match?.gameName}`,
              }),
            ]);
          });
          setMessages((previousMessages) => [
            ...previousMessages,
            createMessage({
              type: 'action',
              status: 'good',
              text: `Importing to server matchId: ${matchId}`,
            }),
          ]);

          promises.push(matchPromise);
        }
        Promise.all(promises)
          .then(() => {
            setUpdateStatus('success');
            dispatchCompetitionAdmin({
              type: SET_GET_API_COMPETITION,
              payload: false,
            });
            setMessages((previousMessages) => [
              ...previousMessages,
              createMessage({
                type: 'result',
                status: 'good',
                text: `Completed comparing competition with api competition`,
              }),
            ]);
          })
          .catch((error) => {
            setUpdateStatus('error');
            createMessage({
              type: 'error',
              status: 'bad',
              text: `Error comparing competition with api competition: ${JSON.stringify(
                error,
              )}`,
            });
          });
      });
    }
  }, [
    competitionAdmin,
    runFlagDeleteServerMatches,
    runGetApiCompetitionAndMatches,
    runImportApiMatch,
    runUpdateCompetition,
  ]);

  return { competitionAdmin, dispatchCompetitionAdmin, messages, updateStatus };
};

export default useCompetitionAdmin;
