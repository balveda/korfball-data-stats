export const updateDataFilterObjectsRangeFilters = ({
  rangeFilter,
  dataFilterObject,
}) => {
  const { bounds, dataAttribute } = rangeFilter;
  const rangeFilters = dataFilterObject.rangeFilters;
  if (rangeFilters) {
    if (bounds) {
      if (!rangeFilters.find((f) => f.dataAttribute === dataAttribute)) {
        return {
          ...dataFilterObject,
          filters: [
            ...dataFilterObject.filters.map((f) => {
              if (f.type === "brushX") {
                f.rangeFilters = [...rangeFilters, rangeFilter];
              }
              return f;
            }),
          ],
        };
      } else {
        return {
          ...dataFilterObject,
          filters: [
            ...dataFilterObject.filters.map((f) => {
              if (f.type === "brushX") {
                f.rangeFilters = [
                  ...rangeFilters.map((f) =>
                    f.dataAttribute === dataAttribute ? rangeFilter : f
                  ),
                ];
              }
              return f;
            }),
          ],
        };
      }
    } else {
      return {
        ...dataFilterObject,
        filters: [
          ...dataFilterObject.filters.map((f) => {
            if (f.type === "brushX") {
              f.rangeFilters = [
                ...rangeFilters.filter(
                  (f) => f.dataAttribute === dataAttribute
                ),
              ];
            }
            return f;
          }),
        ],
      };
    }
  } else {
    return {
      ...dataFilterObject,
      filters: [
        ...dataFilterObject.filters.map((f) => {
          if (f.type === "brushX") {
            f.rangeFilters = [rangeFilter];
          }
          return f;
        }),
      ],
    };
  }
};

export const updateRangeFilters = ({
  rangeFilter,
  dataFilterObject,
  setDataFilterObject,
}) => {
  const { bounds, dataAttribute } = rangeFilter;
  const rangeFilters = dataFilterObject.rangeFilters;
  if (rangeFilters) {
    if (bounds) {
      if (!rangeFilters.find((f) => f.dataAttribute === dataAttribute)) {
        setDataFilterObject({
          ...dataFilterObject,
          filters: [
            ...dataFilterObject.filters.map((f) => {
              if (f.type === "brushX") {
                f.rangeFilters = [...rangeFilters, rangeFilter];
              }
              return f;
            }),
          ],
        });
      } else {
        setDataFilterObject({
          ...dataFilterObject,
          filters: [
            ...dataFilterObject.filters.map((f) => {
              if (f.type === "brushX") {
                f.rangeFilters = [
                  ...rangeFilters.map((f) =>
                    f.dataAttribute === dataAttribute ? rangeFilter : f
                  ),
                ];
              }
              return f;
            }),
          ],
        });
      }
    } else {
      setDataFilterObject({
        ...dataFilterObject,
        filters: [
          ...dataFilterObject.filters.map((f) => {
            if (f.type === "brushX") {
              f.rangeFilters = [
                ...rangeFilters.filter(
                  (f) => f.dataAttribute === dataAttribute
                ),
              ];
            }
            return f;
          }),
        ],
      });
    }
  } else {
    setDataFilterObject({
      ...dataFilterObject,
      filters: [
        ...dataFilterObject.filters.map((f) => {
          if (f.type === "brushX") {
            f.rangeFilters = [rangeFilter];
          }
          return f;
        }),
      ],
    });
  }
};

export const setLeagueFilterData = ({
  dataFilterObject,
  setDataFilterObject,
  activeLeagueIds,
}) => {
  setDataFilterObject({
    ...dataFilterObject,
    filters: [
      ...dataFilterObject.filters.map((f) => {
        if (f.type === "leagues") {
          f.activeLeagueIds = activeLeagueIds;
        }
        return f;
      }),
    ],
  });
};

export const setCompetitionIdFilterData = ({
  dataFilterObject,
  setDataFilterObject,
  filterCompetitionId,
}) => {
  setDataFilterObject({
    ...dataFilterObject,
    filters: [
      ...dataFilterObject.filters.map((f) => {
        if (f.type === "competitionId") {
          f.filterCompetitionId = filterCompetitionId;
        }
        return f;
      }),
    ],
  });
};

const getRangeFilteredData = ({ data, rangeFilters }) => {
  return data.filter((d) => {
    let showData = true;
    rangeFilters.forEach((filter) => {
      const dataAttribute = filter.dataAttribute;
      if (filter && dataAttribute && filter.bounds) {
        if (
          d[dataAttribute] < filter.bounds[0] ||
          d[dataAttribute] > filter.bounds[1]
        ) {
          showData = false;
        }
      }
    });
    return showData;
  });
};

export const setGenderFilterData = ({
  filteredGender,
  dataFilterObject,
  setDataFilterObject,
}) => {
  setDataFilterObject({
    ...dataFilterObject,
    filters: [
      ...dataFilterObject.filters.map((f) => {
        if (f.type === "gender") {
          f.filteredGender = filteredGender;
        }
        return f;
      }),
    ],
  });
};

export const getGenderFilteredData = ({ data, filteredGender }) => {
  return filteredGender
    ? data.filter((d) => d.playerGender === filteredGender)
    : data;
};

export const getFilteredData = ({ data, dataFilterObject }) => {
  let filteredData = data;
  dataFilterObject.filters.forEach((filterObject) => {
    if (filterObject.activeLeagueIds && filterObject.activeLeagueIds.length) {
      const { activeLeagueIds } = filterObject;
      filteredData = filteredData.filter((d) =>
        activeLeagueIds.includes(d.leagueId)
      );
    }
    if (filterObject.rangeFilters && filterObject.rangeFilters.length) {
      const { rangeFilters } = filterObject;
      filteredData = getRangeFilteredData({
        data: filteredData,
        rangeFilters,
      });
    }
    if (filterObject.filteredGender) {
      const { filteredGender } = filterObject;
      filteredData = getGenderFilteredData({
        data: filteredData,
        filteredGender,
      });
    }
  });

  return filteredData;
};

export const getFilteredActions = ({ allActions, dataFilterObject }) => {
  let filteredData = allActions;
  dataFilterObject.filters.forEach((filterObject) => {
    if (filterObject.rangeFilters && filterObject.rangeFilters.length) {
      const { rangeFilters } = filterObject;
      filteredData = getRangeFilteredData({
        data: filteredData,
        rangeFilters,
      });
    }
  });

  return filteredData;
};
