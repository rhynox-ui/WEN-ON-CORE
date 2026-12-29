// node --test : every English text on the page is translated in every language, and keeps its names and numbers.
import assert from "node:assert/strict";
import {readFileSync, readdirSync} from "node:fs";
import {test} from "node:test";
const file = (p) => readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8");
const body = file("index.html").split("<body>")[1].replace(/<(\w+)[^>]*translate="no"[^>]*>.*?<\/\1>/gs, "").replace(/<script.*?<\/script>/gs, "");
const same = new Set(["$WEN", "X", "Telegram", "200X", "$WEN on Core"]);
const texts = new Set([...body.replace(/<[^>]+>/g, "\n").split("\n"), ...[...body.matchAll(/(?:alt|aria-label)="([^"]+)"/g)].map((m) => m[1]), ...[...file("app.js").matchAll(/say\("([^"]+)"\)/g)].map((m) => m[1])]
  .map((t) => t.trim()).filter((t) => t && !same.has(t) && !t.startsWith("The WEN cat: ")).concat("The WEN cat: {a}"));
const codes = readdirSync(new URL("../public/lang/", import.meta.url)).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
test("the eleven languages beside English", () => assert.deepEqual(codes.sort(), ["bn", "fil", "hi", "id", "ja", "ko", "ms", "th", "vi", "zh", "zh-TW"]));
for (const c of codes) test(c, () => {
  const words = JSON.parse(file(`lang/${c}.json`));
  assert.deepEqual(Object.keys(words).sort(), [...texts].sort());
  for (const [en, to] of Object.entries(words)) for (const keep of ["$WEN", "WEN", "200", "Core", "Telegram", "🟢", "{a}"]) if (en.includes(keep)) assert.ok(to.includes(keep), `${en} → ${to} lost ${keep}`);
});
