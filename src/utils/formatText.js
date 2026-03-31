export const convertNumberToText = (number) => {
  switch (number) {
    case 0:
      return "zero";
    case 1:
      return "one";
    case 2:
      return "two";
    case 3:
      return "three";
    case 4:
      return "four";
    case 5:
      return "five";
    case 6:
      return "six";
    case 7:
      return "seven";
    case 8:
      return "eight";
    case 9:
      return "nine";
    default:
      return number;
  }
};

export const howLongAgo = (dateString) => {
  const startDate = new Date(dateString);
  const today = new Date();
  const utcDate1 = Date.UTC(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate()
  );
  const utcToday = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const timeDifference = utcToday - utcDate1;
  const daysDifference = Math.floor(timeDifference / millisecondsPerDay);
  const monthsDifference = Math.floor(timeDifference * 3.8026e-10);
  const yearsDifference = Math.floor(monthsDifference / 12);

  return yearsDifference >= 1
    ? `${yearsDifference} year${yearsDifference === 1 ? "" : "s"} ago`
    : monthsDifference >= 1
    ? `${monthsDifference} month${monthsDifference === 1 ? "" : "s"} ago`
    : `${daysDifference} day${daysDifference === 1 ? "" : "s"} ago`;
};

export const daysBetweenDateAndToday = (dateString) => {
  const startDate = new Date(dateString);
  const today = new Date();
  const utcDate1 = Date.UTC(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate()
  );
  const utcToday = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const timeDifference = utcToday - utcDate1;
  const daysDifference = Math.floor(timeDifference / millisecondsPerDay);

  return daysDifference;
};

export const padNumberTo2Digits = (n) => {
  const s = n.toString();
  return s.length === 1 ? "0" + s : s;
};

export const convertToMinutes = (seconds, showLeadingZero = false) => {
  const minutes = Math.abs(seconds / 60);
  const sign = seconds < -0.99 ? "-" : "";
  const padSpace = showLeadingZero && minutes < 10 ? "0" : "";
  return `${sign}${padSpace}${Math.floor(
    minutes
  ).toString()}:${padNumberTo2Digits(Math.floor(Math.abs(seconds)) % 60)}
    `;
};

export const formatPlayerPitchTime = (time) => {
  // Hours, minutes and seconds
  var hrs = ~~(time / 3600);
  var mins = ~~((time % 3600) / 60);
  var secs = ~~time % 60;
  // Output like "1:01" or "4:03:59" or "123:03:59"
  var ret = "";
  if (hrs > 0) {
    ret += "" + hrs + ":" + (mins < 10 ? "0" : "");
  }
  ret += "" + String(mins).padStart(1, "0") + ":" + (secs < 10 ? "0" : "");
  ret += "" + secs;
  return ret;
};

export const formatPlayerPitchTimeShort = (time) => {
  var hrs = ~~(time / 3600);
  var mins = ~~((time % 3600) / 60);
  var ret = "";
  if (hrs > 0) {
    ret += "" + hrs + ":" + (mins < 10 ? "0" : "");
  }
  ret += "" + String(mins).padStart(1, "0");
  return ret;
};

export const convertToSecondsWithSign = (props) => {
  const seconds = Math.floor(props);
  const sign = Math.abs(seconds) < 1 ? "" : seconds < -0.99 ? "-" : "+";
  return `${sign}${Math.abs(seconds)}s`;
};

export const convertToSeconds = (props) => {
  const seconds = Math.floor(props);
  return `${Math.abs(seconds)}s`;
};

export const formatPlayerNameToTitleCase = (str) => {
  const doNoChange = ["den", "de", "der", "van"];
  return str
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .split(" ")
    .map(function (word) {
      return doNoChange.includes(word)
        ? word
        : word.replace(word[0], word[0].toUpperCase());
    })
    .join(" ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\?/g, "");
};

export const formatPlayerUrl = (playerName) => {
  return playerName
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll(" ", "-");
};

export const labelFormats = {
  none: (d) => d,
  round0: (d) => parseInt(d),
  round1: (d) => (parseInt(d * 10, 10) / 10).toFixed(1),
  round2: (d) => (parseInt(d * 100, 10) / 100).toFixed(2),
  round0s: (d) => `${parseInt(d)}s`,
  round1s: (d) => `${(parseInt(d * 10, 10) / 10).toFixed(1)}s`,
  percentage0: (d) => (!isNaN(d) ? `${Math.ceil(d * 100)}%` : "-"),
  percentage1: (d) =>
    !isNaN(d) ? `${(parseInt(d * 1000, 10) / 10).toFixed(1)}%` : "-",
  padNumberTo2Spaces: (n) => {
    const s = n.toString();
    return s.length === 1 ? `\u00A0\u00A0${s}` : s;
  },
};

export const parseTimeDifference = (fixedTime, movingTime, precision = 10) => {
  const seconds = Math.abs(
    parseInt((fixedTime - movingTime) * precision, 10) / precision
  );
  const prefix = seconds === 0 ? "" : fixedTime < movingTime ? "-" : "+";
  return fixedTime < movingTime
    ? `${prefix}${seconds}s earlier`
    : `${prefix}${seconds}s later`;
};

export const sanitize = (string) => {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#x27;",
    "/": "&#x2F;",
  };
  const reg = /[&<>"'/]/gi;
  return string.replace(reg, (match) => map[match]);
};

export const formatDate = (date) => {
  const d = new Date(date);
  return (
    ("0" + d.getUTCDate()).slice(-2) +
    "/" +
    ("0" + (d.getUTCMonth() + 1)).slice(-2) +
    "/" +
    d.getUTCFullYear() +
    "  " +
    ("0" + d.getUTCHours()).slice(-2) +
    ":" +
    ("0" + d.getUTCMinutes()).slice(-2) +
    ":" +
    ("0" + d.getUTCSeconds()).slice(-2)
  );
};

export const formatDateTimeShort = (date) => {
  const d = new Date(date);
  return (
    ("0" + d.getUTCDate()).slice(-2) +
    "/" +
    ("0" + (d.getUTCMonth() + 1)).slice(-2) +
    "/" +
    d.getUTCFullYear() +
    "  " +
    ("0" + d.getUTCHours()).slice(-2) +
    ":" +
    ("0" + d.getUTCMinutes()).slice(-2)
  );
};

export const formatShortDate = (date) => {
  const d = new Date(date);
  return (
    ("0" + d.getUTCDate()).slice(-2) +
    "/" +
    ("0" + (d.getUTCMonth() + 1)).slice(-2) +
    "/" +
    d.getUTCFullYear()
  );
};
export const formatDateDDMM = (date) => {
  const d = new Date(date);
  return (
    ("0" + d.getUTCDate()).slice(-2) +
    "/" +
    ("0" + (d.getUTCMonth() + 1)).slice(-2)
  );
};

export const formatMonthYearDate = (date) => {
  const d = new Date(date);
  return ("0" + (d.getUTCMonth() + 1)).slice(-2) + "/" + d.getUTCFullYear();
};

export const formatTime = (date) => {
  const d = new Date(date);
  return (
    ("0" + d.getUTCHours()).slice(-2) +
    ":" +
    ("0" + d.getUTCMinutes()).slice(-2)
  );
};

const isToday = (createdAt) => {
  const today = new Date();
  const someDate = new Date(createdAt);
  return (
    someDate.getDate() === today.getDate() &&
    someDate.getMonth() === today.getMonth() &&
    someDate.getFullYear() === today.getFullYear()
  );
};

export const getCreatedAtText = (createdAt) => {
  if (isToday(createdAt)) {
    return `${formatTime(createdAt)} today`;
  } else {
    return formatDate(createdAt);
  }
};

export const createOrdinal = (n) => {
  let ord = "th";
  if (n % 10 === 1 && n % 100 !== 11) {
    ord = "st";
  } else if (n % 10 === 2 && n % 100 !== 12) {
    ord = "nd";
  } else if (n % 10 === 3 && n % 100 !== 13) {
    ord = "rd";
  }
  return `${n}${ord}`;
};
