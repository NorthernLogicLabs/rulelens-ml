import fs from "node:fs";
import assert from "node:assert/strict";
import { trace, forest } from "./dist/engine.js";
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const data = read("dist/models.json"),
  checks = read("checks.json");
let count = 0;
for (const [d, c] of checks.entries()) {
  const m = data.levels[d],
    hits = [0, 0, 0, 0];
  c.points.forEach((p, i) => {
    const f = forest(data.forest, p);
    assert.equal(f, c.forest[i]);
    const [a, b] = ["direct", "surrogate"].map((k) => {
      const t = trace(m[k], p);
      assert.deepEqual([t.label, t.path], c[k][i]);
      return t.label;
    });
    if (i < 200) {
      const y = data.points[i][3];
      [a === y, b === y, f === y, b === f].forEach(
        (v, j) => (hits[j] += Number(v)),
      );
    }
    count++;
  });
  assert.deepEqual(
    hits.map((n) => n / 200),
    [
      "direct_accuracy",
      "surrogate_accuracy",
      "teacher_accuracy",
      "fidelity",
    ].map((k) => m.metrics[k]),
  );
  console.log(d + 1, hits);
}
assert.equal(checks.length, 6);
console.log(count, "point/depth comparisons passed");
