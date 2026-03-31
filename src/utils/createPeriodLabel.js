export const createPeriodLabel = (matchPeriod, matchPeriods) => {
  switch (matchPeriods) {
    case 2:
      switch (matchPeriod) {
        case 1:
          return "1st half";
        case 2:
          return "2nd half";
        case 3:
          return "Golden goal";
        case 4:
          return "Golden goal 2";
        default:
      }
      break;
    case 4:
      switch (matchPeriod) {
        case 1:
        case 2:
        case 3:
        case 4:
          return `Q${matchPeriod}`;
        case 5:
          return "Golden goal";
        case 6:
          return "Golden goal 2";
        default:
      }
      break;
    default:
      return `period ${matchPeriod}`;
  }
};
