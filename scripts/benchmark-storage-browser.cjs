/* Optional browser tooling: see docs/PERFORMANCE.md. Fresh context, synthetic keys only. */
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const fs = require("fs");
(async () => {
  const b = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  const c = await b.newContext();
  const p = await c.newPage();
  await p.goto(process.env.BENCHMARK_URL || "http://127.0.0.1:4173/");
  await p.addScriptTag({
    content: fs.readFileSync(
      require("node:path").join(__dirname, "../src/classic/workspace-core.js"),
      "utf8",
    ),
  });
  const results = await p.evaluate(() => {
    let results = [];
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
      const key = "disposable-storage-benchmark";
      let writes = [],
        reads = [],
        error = null;
      localStorage.removeItem(key);
      localStorage.removeItem(key + ".recovery");
      for (let i = 0; i < 5; i++) {
        try {
          let t = performance.now();
          WorkspaceCore.write(localStorage, key, workspace);
          writes.push(performance.now() - t);
          t = performance.now();
          WorkspaceCore.load(localStorage, key);
          reads.push(performance.now() - t);
        } catch (e) {
          error = { name: e.name, message: e.message };
          break;
        }
      }
      results.push({
        words: count,
        samplesCompleted: writes.length,
        writeMs: writes,
        readMs: reads,
        error,
      });
      localStorage.removeItem(key);
      localStorage.removeItem(key + ".recovery");
    }
    return results;
  });
  fs.writeFileSync(
    process.argv[2] || "/tmp/conlang-browser-storage.json",
    JSON.stringify(
      {
        browser: await b.version(),
        synthetic: true,
        notes:
          "Fresh Chromium context; uses real WorkspaceCore.write/load including recovery snapshot. Timings include synchronous serialization and integrity checks. Not a guarantee for other browsers.",
        results,
      },
      null,
      2,
    ),
  );
  console.log(JSON.stringify(results));
  await b.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
