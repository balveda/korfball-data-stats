import { useState, useEffect, useRef } from "react";

function useInterval(callback, delay) {
  const callbacRef = useRef();

  useEffect(() => {
    callbacRef.current = callback;
  });

  useEffect(() => {
    if (!delay) {
      return () => {};
    }

    const interval = setInterval(() => {
      callbacRef.current && callbacRef.current();
    }, delay);
    return () => clearInterval(interval);
  }, [delay]);
}

const updateTime = 100000;
export default function useMatchTimer({ clockActions }) {
  const [matchTimeSeconds, setMatchTimeSeconds] = useState(0);
  const [actions, setClockActions] = useState(clockActions);

  const lastAction = actions?.length ? actions[actions.length - 1] : null;
  const clockRunning = lastAction
    ? lastAction.clockStatus === "clockRunning"
    : false;

  useInterval(
    () => {
      if (lastAction && clockRunning) {
        const now = new Date().getTime();
        const secondsSinceLastAction =
          (now - lastAction.realTimeCreatedAt) / 1000;
        setMatchTimeSeconds(
          lastAction.matchTimeSeconds + secondsSinceLastAction
        );
      }
    },
    clockRunning ? updateTime : null
  );

  const setTime = () => {};

  return { matchTimeSeconds, clockRunning, setTime, setClockActions };
}
