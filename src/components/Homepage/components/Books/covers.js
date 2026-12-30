import covers from "./covers.json";

const CACHE_PREFIX = "book-cover:";

const normalize = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export const localCover = (title) => {
  const file = covers[title.trim()];
  return file ? `${process.env.PUBLIC_URL}/covers/${file}` : null;
};

// Open Library always answers with something, so only trust matching titles
export const pickCover = (title, docs) => {
  const wanted = normalize(title);
  const match = docs.find((doc) => doc.cover_i && normalize(doc.title) === wanted);
  return match
    ? `https://covers.openlibrary.org/b/id/${match.cover_i}-M.jpg`
    : null;
};

const readCache = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeCache = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Without storage the cover is simply looked up again next time
  }
};

// Books added later are not in covers.json: look them up once per browser
export const findCover = async (title) => {
  const key = CACHE_PREFIX + normalize(title);
  const cached = readCache(key);
  if (cached !== null) return cached || null;

  const query = new URLSearchParams({
    title: title.trim(),
    fields: "title,cover_i",
    limit: "10",
  });
  const response = await fetch(`https://openlibrary.org/search.json?${query}`);
  if (!response.ok) return null;
  const cover = pickCover(title, (await response.json()).docs || []);
  writeCache(key, cover || "");
  return cover;
};
