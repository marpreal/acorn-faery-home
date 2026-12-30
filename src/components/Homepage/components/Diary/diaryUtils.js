const pad = (number) => String(number).padStart(2, "0");

export const toKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const fromKey = (key) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const longDate = (key) =>
  fromKey(key).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const time = (date) =>
  date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

const dayAndTime = (date) =>
  `${date.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}, at ${time(date)}`;

// What to say above each part of the day
export const partLabel = (key, part, previous) => {
  const written = new Date(part.createdAt);
  if (!previous) {
    return toKey(written) === key ? `At ${time(written)}` : `Written on ${dayAndTime(written)}`;
  }
  const sameDay = toKey(written) === toKey(new Date(previous.createdAt));
  return sameDay ? `A pause... back at ${time(written)}` : `A long pause... back on ${dayAndTime(written)}`;
};

// Weeks from Monday to Sunday, with null outside the month
export const monthDays = (year, month) => {
  const blanks = (new Date(year, month, 1).getDay() + 6) % 7;
  const length = new Date(year, month + 1, 0).getDate();
  return [
    ...Array(blanks).fill(null),
    ...Array.from({ length }, (_, index) => toKey(new Date(year, month, index + 1))),
  ];
};
