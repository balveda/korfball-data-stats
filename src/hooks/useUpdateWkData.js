import { useReducer, useState, useEffect } from "react";
import { SET_COMPETITIONS } from "./useUpdateWkDataTypes";

import { useAsync } from "./useAsync";
import { client } from "../api/api-client";

const competitionsReducer = (competitionsStatus, action) => {
  switch (action.type) {
    case SET_COMPETITIONS: {
      return {
        ...competitionsStatus,
        competitions: [
          ...competitionsStatus.competitions,
          ...action.payload.competitions,
        ],
        uncompletedCompetitionIds: [
          ...competitionsStatus.uncompletedCompetitionIds,
          ...action.payload.competitions
            .filter((c) => !c.competitionComplete)
            .map((c) => c.competitionId),
        ],
      };
    }
  }
};

// check for new competitions
// => competition
// check for changed matches => delete and reimport
// check all unfinished => import matchPlayers, actions => end processed data

const useUpdateWkData = () => {
  const [competitionIdsToUpdate, setCompetitionIdsToUpdate] = useState();
  const [matchObjectsToUpdate, setMatchObjectsToUpdate] = useState();
  const [updatedMatchObjects, setUpdatedMatchObjects] = useState([]);
  const [updatingMatches, setUpdatingMatches] = useState(false);
  const [getNewCompetitions, setGetNewCompetitions] = useState(false);
  const { run: runGetNewCompetitions } = useAsync();
  const { run: runCompetitionUncompletedMatchIds } = useAsync();
  const { run: runUpdateCompetitionSummary } = useAsync();
  const [errors, setErrors] = useState([]);

  const [competitionsStatus, dispatchCompetitionsStatus] = useReducer(
    competitionsReducer,
    { competitions: [], uncompletedCompetitionIds: [] }
  );

  const disabled = true;

  // get new competitions
  useEffect(() => {
    if (getNewCompetitions) {
      runGetNewCompetitions(
        client(`/api/import-wk-api-data/get-new-competitions`)
      ).then((result) => {
        if (result.error) {
          setErrors((previousErrors) => [
            ...previousErrors,
            { type: "getNewCompetitions", error: result.error },
          ]);
        } else {
          dispatchCompetitionsStatus({
            type: SET_COMPETITIONS,
            payload: { competitions: result.createdCompetitions },
          });
          setGetNewCompetitions(false);
        }
      });
    }
  }, [getNewCompetitions, runGetNewCompetitions]);

  // set competitionIds to update
  useEffect(() => {
    if (
      !disabled &&
      getNewCompetitions &&
      competitionsStatus.uncompletedCompetitionIds.length
    ) {
      setCompetitionIdsToUpdate(competitionsStatus.uncompletedCompetitionIds);
    }
  }, [
    competitionsStatus.competitions,
    competitionsStatus.uncompletedCompetitionIds,
    disabled,
    getNewCompetitions,
  ]);

  // set matchIds to update
  useEffect(() => {
    if (!disabled && competitionIdsToUpdate && !matchObjectsToUpdate) {
      const matchObjects = [];
      const promises = [];
      for (const competitionId of competitionIdsToUpdate) {
        const promise = runCompetitionUncompletedMatchIds(
          client(
            `/api/import-wk-api-data/get-competition-uncompleted-matchIds/${competitionId}`
          )
        ).then((result) => {
          if (result.error) {
            setErrors((previousErrors) => [
              ...previousErrors,
              { competitionId, error: result.error },
            ]);
          } else {
            matchObjects.push(
              ...result
                .filter(
                  (matchId) => !matchObjects.find((m) => m.matchId === matchId)
                )
                .map((matchId) => {
                  return {
                    competitionId,
                    matchId,
                  };
                })
            );
          }
        });

        promises.push(promise);
      }

      Promise.all(promises).then(() => {
        if (!errors.length) {
          setMatchObjectsToUpdate(matchObjects);
        }
      });
    }
  }, [
    competitionIdsToUpdate,
    disabled,
    errors.length,
    matchObjectsToUpdate,
    runCompetitionUncompletedMatchIds,
    runUpdateCompetitionSummary,
  ]);

  useEffect(() => {
    if (matchObjectsToUpdate && !updatingMatches) {
      setUpdatingMatches(true);
      const promises = [];
      const competitionIds = [];
      for (const matchObject of matchObjectsToUpdate) {
        const { matchId, competitionId } = matchObject;
        if (!competitionIds.includes(competitionId)) {
          competitionIds.push(competitionId);
        }
        const promise = runCompetitionUncompletedMatchIds(
          client(`/api/import-wk-api-data/import-api-match`, {
            method: "POST",
            body: JSON.stringify({ matchId, competitionId }),
          })
        ).then((result) => {
          if (result.error) {
            setErrors((previousErrors) => [
              ...previousErrors,
              { matchId, error: result.error },
            ]);
          } else {
            setUpdatedMatchObjects((prev) => [...prev, matchObject]);
          }
        });
        promises.push(promise);
      }
      const newPromises = [];
      Promise.all(promises).then(() => {
        for (const competitionId of competitionIds) {
          const promise = runUpdateCompetitionSummary(
            client(`/api/import-wk-api-data/update-competition-summary`, {
              method: "POST",
              body: JSON.stringify({ competitionId }),
              headers: { "Content-Type": "application/json" },
            })
          );
          newPromises.push(promise);
        }
      });
      Promise.all(newPromises).then(() => {
        console.info("updated competitions summaries for ", competitionIds);
      });
    }
  }, [
    errors,
    matchObjectsToUpdate,
    runCompetitionUncompletedMatchIds,
    runUpdateCompetitionSummary,
    updatingMatches,
  ]);

  const importNewCompetitions = () => {
    setGetNewCompetitions(true);
  };
  return {
    dispatchCompetitionsStatus,
    importNewCompetitions,
    updateWkDataErrors: errors,
    updatedMatchObjects,
  };
};

export default useUpdateWkData;
