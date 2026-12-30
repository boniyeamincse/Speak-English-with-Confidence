import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const read = (path) =>
  JSON.parse(readFileSync("json-bd/speak-01/" + path, "utf8"));
const ids = new Set();
const target = process.argv[2];
if (target !== undefined)
  assert(/^\d{3}$/.test(target), "Use a three-digit lesson ID");

function text(value, field) {
  assert(typeof value === "string" && value.trim(), field);
}
function rows(items, field, keys) {
  assert(Array.isArray(items) && items.length, field);
  items.forEach((item, i) => {
    if (!keys) text(item, field + "[" + i + "]");
    else for (const key of keys) text(item[key], field + "[" + i + "]." + key);
  });
}
let published = 0;
for (const part of read("catalog.json").parts) {
  const last = part.categories.at(-1).topics.at(-1);
  for (const category of part.categories) {
    for (const topic of category.topics) {
      const { id, status } = topic;
      assert(
        typeof id === "string" && /^\d{3}$/.test(id) && !ids.has(id),
        "Invalid or duplicate ID " + id,
      );
      ids.add(id);
      text(topic.title, id + ".title");
      assert(["published", "draft"].includes(status), id + ".status");
      if (status === "published") published++;
      if (target !== undefined ? id !== target : status === "draft") continue;
      const lesson = read("lessons/" + id + ".json");
      assert.equal(lesson.id, id, id + ".id");
      {
        const fields = [
          "id",
          "objective",
          "introduction",
          "levels",
          "vocabulary",
          "phrases",
          "structures",
          "mistakes",
          "conversation",
          ...(topic === last ? ["partChallenge"] : []),
          "practice",
          "assessment",
          "finalGoal",
        ];
        assert.deepEqual(
          Object.keys(lesson).sort(),
          fields.sort(),
          id + ".fields",
        );
        assert.deepEqual(
          Object.keys(lesson.levels ?? {}).sort(),
          ["advanced", "easy", "medium"],
          id + ".levels",
        );
      }
      text(lesson.objective, id + ".objective");
      for (const field of ["introduction", "finalGoal"])
        rows(lesson[field], id + "." + field);
      for (const level of ["easy", "medium", "advanced"]) {
        const field = id + ".levels." + level;
        assert.equal(lesson.levels?.[level]?.length, 3, field);
        rows(lesson.levels[level], field, ["question"]);
        lesson.levels[level].forEach(({ answers }, i) => {
          const key = field + "[" + i + "].answers";
          rows([answers], key, ["short", "natural", "detailed"]);
          assert.equal(
            new Set(
              [answers.short, answers.natural, answers.detailed].map((x) =>
                x.trim(),
              ),
            ).size,
            3,
            key,
          );
        });
      }
      rows(lesson.vocabulary, id + ".vocabulary", [
        "word",
        "meaningBn",
        "example",
      ]);
      rows(
        lesson.vocabulary.filter((row) => "definitionEn" in row),
        id + ".definitions",
        ["definitionEn"],
      );
      rows(lesson.phrases, id + ".phrases", ["phrase", "meaningBn"]);
      rows(lesson.structures, id + ".structures", ["pattern", "example"]);
      rows(lesson.mistakes, id + ".mistakes", [
        "incorrect",
        "correct",
        "reasonBn",
      ]);
      rows(lesson.conversation, id + ".conversation", ["speaker", "line"]);
      assert.equal(
        new Set(lesson.conversation.map((t) => t.speaker)).size,
        2,
        id + ".conversation",
      );
      for (const row of lesson.mistakes) {
        assert(
          row.incorrect !== row.correct &&
            /\p{Script=Bengali}/u.test(row.reasonBn),
          id + ".mistakes",
        );
      }
      if (topic === last) {
        text(lesson.partChallenge?.title, id + ".partChallenge.title");
        rows(lesson.partChallenge.minutes, id + ".partChallenge.minutes");
        assert.equal(
          lesson.partChallenge.minutes.length,
          5,
          id + ".partChallenge.minutes",
        );
      }
      rows(lesson.practice, id + ".practice", ["title", "instructionBn"]);
      {
        for (const field of ["vocabulary", "phrases", "practice"]) {
          const key = field === "practice" ? "instructionBn" : "meaningBn";
          lesson[field].forEach((row, index) =>
            assert(
              /\p{Script=Bengali}/u.test(row[key]),
              id + "." + field + "[" + index + "]." + key,
            ),
          );
        }
      }
      rows(lesson.assessment, id + ".assessment", ["id", "statement"]);
      assert.equal(
        new Set(lesson.assessment.map((x) => x.id)).size,
        lesson.assessment.length,
        id + ".assessment IDs",
      );
    }
  }
}
if (target !== undefined) {
  assert(ids.has(target), "Unknown topic " + target);
  console.log("Validated lesson", target);
} else {
  assert(published, "Missing published lesson");
  console.log(ids.size, "topics,", published, "published");
}
