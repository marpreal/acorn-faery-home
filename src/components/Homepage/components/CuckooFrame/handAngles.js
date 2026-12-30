// Degrees from twelve. The hour hand creeps on between one hour and the next.
export const handAngles = (time) => ({
  hour: (time.getHours() % 12) * 30 + time.getMinutes() / 2,
  minute: time.getMinutes() * 6,
});
