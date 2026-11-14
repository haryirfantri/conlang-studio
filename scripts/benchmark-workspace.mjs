/* Synthetic data only. Measures CPU cost, not browser storage capacity. */
import { createRequire } from "node:module";
import { performance } from "node:perf_hooks";
import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url),
  core = require("../src/classic/workspace-core.js");
const { searchableWord } = require("../frontend/lexicon-model.ts");
const samples = 7;
function measure(fn) {
  const times = [];
  for (let i = 0; i < samples; i++) {
    const t = performance.now();
    fn();
    times.push(performance.now() - t);
  }
  times.sort((a, b) => a - b);
  return {
    medianMs: +times[Math.floor(samples / 2)].toFixed(2),
    maxMs: +times.at(-1).toFixed(2),
  };
}
const results = [];
for (const count of [1000, 10000, 50000]) {
  const words = Array.from({ length: count }, (_, i) => ({
    id: "synthetic-" + i,
    word: "tala" + i,
    ipa: "ˈta.la",
    meaning: "Synthetic sun " + i,
    pos: "noun",
    notes: "Disposable benchmark entry. ".repeat(4),
    senses: [],
  }));
  const workspace = {
    version: 2,
    selected: "benchmark",
    languages: [{ id: "benchmark", name: "Synthetic benchmark", words }],
  };
  const text = JSON.stringify(core.pack(workspace));
  results.push({
    words: count,
    jsonBytes: Buffer.byteLength(text),
    utf16Bytes: text.length * 2,
    packAndSerialize: measure(() => JSON.stringify(core.pack(workspace))),
    parseAndVerify: measure(() => core.unpack(text)),
    searchIndex: measure(() =>
      words.map((w) => searchableWord(w, new Map(), "")),
    ),
  });
}
const report = {
  recordedAt: new Date().toISOString(),
  node: process.version,
  synthetic: true,
  samples,
  notes:
    "CPU timings are machine-specific; storage quota and real UI latency require browser measurement.",
  results,
};
const json = JSON.stringify(report, null, 2);
console.log(json);
const output = process.argv[2];
if (output) writeFileSync(output, json + "\n");
