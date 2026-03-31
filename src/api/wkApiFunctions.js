export const getCompetitionFromWorldKorfballApi = ({ competitionId }) => {
  try {
    return fetch(
      `https://www.worldkorfball.sport/api/competitions/${competitionId}`
    ).then((response) => {
      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.status}`);
      }
      const responseArray = response.json();
      if (!Array.isArray(responseArray) || !responseArray[0]) {
        throw new Error(`Response was not valid`);
      } else {
        return responseArray[0];
      }
    });
  } catch (err) {
    return { error: err.message };
  }
};

export const getMatchFromWorldKorfballApi = ({ matchId }) => {
  try {
    return fetch(`https://www.worldkorfball.sport/api/matches/${matchId}`).then(
      (response) => {
        if (!response.ok) {
          throw new Error(`Network response was not ok: ${response.status}`);
        }
        return response.json();
      }
    );
  } catch (err) {
    return { error: err.message };
  }
};

export const getMatchPlayersFromWorldKorfballApi = ({ matchId }) => {
  try {
    return fetch(
      `https://www.worldkorfball.sport/api/players/match/${matchId}/?limit=100`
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

export const getRecentCompetitionsFromWorldKorfballApi = (
  numberOfCompetitions = 5
) => {
  try {
    return fetch(
      `https://www.worldkorfball.sport/api/competitions/type/1/?limit=${numberOfCompetitions}&sort=DESC`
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

export const getCompetitionMatchesFromApi = ({ competitionId }) => {
  try {
    return fetch(
      `https://www.worldkorfball.sport/api/matches/competition/${competitionId}/?limit=200`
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

export const getCompetitionAndCompetitionMatchesFromApi = ({
  competitionId,
}) => {
  try {
    const result = {};
    const competitionPromise = fetch(
      `https://www.worldkorfball.sport/api/competitions/${competitionId}`
    ).then((response) => {
      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.status}`);
      }

      result.apiCompetitionArray = response.json();
    });
    const matchesPromise = fetch(
      `https://www.worldkorfball.sport/api/matches/competition/${competitionId}/?limit=200`
    ).then((response) => {
      if (!response.ok) {
        throw new Error(`Network response was not ok: ${response.status}`);
      }
      result.apiMatches = response.json();
    });

    return Promise.all([competitionPromise, matchesPromise]).then(() => {
      return result;
    });
  } catch (err) {
    return { error: err.message };
  }
};
