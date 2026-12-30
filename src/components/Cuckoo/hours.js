import { useEffect, useState } from "react";

const HOUR = 60 * 60 * 1000;

// Calls back at every o'clock. A sleeping computer or a hidden tab can wake the
// timer late, so isOnTime tells whether the hour has really just struck.
export const onEveryHour = (callback) => {
  let timer;
  const schedule = () => {
    const next = new Date();
    next.setHours(next.getHours() + 1, 0, 0, 50);
    timer = setTimeout(() => {
      const now = new Date();
      callback({ hour: now.getHours(), isOnTime: now.getMinutes() === 0 });
      schedule();
    }, Math.min(next - Date.now(), HOUR));
  };
  schedule();
  return () => clearTimeout(timer);
};

export const isBedtime = (hour) => hour >= 23 || hour < 7;

export const useBedtime = () => {
  const [hour, setHour] = useState(() => new Date().getHours());
  useEffect(() => {
    const refresh = () => setHour(new Date().getHours());
    const stop = onEveryHour(refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return isBedtime(hour);
};
