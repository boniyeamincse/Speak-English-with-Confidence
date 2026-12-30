import catalog from "../json-bd/speak-01/catalog.json";

export const parts = catalog.parts;
export const categories = parts.flatMap((part) => part.categories);
export const topics = categories.flatMap((category) => category.topics);
export const firstLesson =
  "/speak-01/" + topics.find((topic) => topic.status === "published").id;
const files = import.meta.glob("../json-bd/speak-01/lessons/*.json", {
  import: "default",
});
export function loadLesson(id) {
  return files["../json-bd/speak-01/lessons/" + id + ".json"]();
}

const session = new Map();
export function read(key) {
  if (session.has(key)) return session.get(key);
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
export function save(key, value) {
  session.set(key, value);
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* session fallback */
  }
}
