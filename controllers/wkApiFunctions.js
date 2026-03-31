const fetch = require("node-fetch");

const getMatchFromApi = async (matchId) => {
  const response = await fetch(
    `https://www.worldkorfball.org/api/matches/${matchId}`
  );
  const data = await response.json();
  return data;
};

const getMatchPlayersFromApi = async (matchId) => {
  const response = await fetch(
    `https://www.worldkorfball.org/api/players/match/${matchId}/?limit=100`
  );
  const data = response.json();
  return data;
};

const getAllCompetitionsFromApi = async () => {
  const response = await fetch(
    `https://www.worldkorfball.org/api/competitions/type/1/?limit=200&sort=DESC`
  );
  const data = response.json();
  return data;
};

const getCompetitionFromApi = async (competitionId) => {
  const response = await fetch(
    `https://www.worldkorfball.org/api/competitions/${competitionId}`
  );
  const data = response.json();

  return data;
};

const getCompetitionMatchesFromApi = async (competitionId) => {
  const response = await fetch(
    `https://www.worldkorfball.org/api/matches/competition/${competitionId}/?limit=200`
  );
  const data = response.json();
  return data;
};

const getCompetitionsFromApi = async ({ numberOfCompetitions = 5 }) => {
  const response = await fetch(
    `https://www.worldkorfball.org/api/competitions/type/1/?limit=${numberOfCompetitions}&sort=DESC`
  );
  const data = response.json();
  return data;
};

const getTeamFromApi = async (teamId) => {
  const response = await fetch(
    `https://www.worldkorfball.org/api/teams/${teamId}`
  );
  const data = response.json();
  return data;
};

module.exports = {
  getMatchFromApi,
  getMatchPlayersFromApi,
  getCompetitionFromApi,
  getCompetitionMatchesFromApi,
  getAllCompetitionsFromApi,
  getCompetitionsFromApi,
  getTeamFromApi,
};
