// One painting per month, all in the public domain. The position is the part
// that stays visible when the picture is cropped to fit the page.
const PAINTINGS = [
  ["The Enchanted Garden of Messer Ansaldo", "Marie Spartali Stillman", "50% 60%"],
  ["Fiammetta Singing", "Marie Spartali Stillman", "50% 30%"],
  ["Boreas", "John William Waterhouse", "50% 5%"],
  ["Spring (Apple Blossoms)", "John Everett Millais", "50% 60%"],
  ["The Fairy Wood", "Henry Meynell Rheam", "50% 34%"],
  ["The Soul of the Rose", "John William Waterhouse", "50% 5%"],
  ["Gathering Summer Flowers in a Devonshire Garden", "John William Waterhouse", "50% 44%"],
  ["Carnation, Lily, Lily, Rose", "John Singer Sargent", "50% 24%"],
  ["Rabbit Among the Fairies", "John Anster Fitzgerald", "50% 60%"],
  ["The Magic Circle", "John William Waterhouse", "50% 48%"],
  ["Autumn Leaves", "John Everett Millais", "50% 26%"],
  ["Snegurochka, the Snow Maiden", "Viktor Vasnetsov", "50% 100%"],
];

export const monthPicture = (month) => {
  const [title, painter, position] = PAINTINGS[month];
  const file = String(month + 1).padStart(2, "0");
  return {
    src: require(`../../../../assets/images/months/${file}.jpg`),
    title: `${title}, by ${painter}`,
    position,
  };
};
