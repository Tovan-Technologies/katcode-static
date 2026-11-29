"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const SRC = __dirname;
const ROOT = path.resolve(SRC, "..");
const [command, ...args] = process.argv.slice(2);
function run(program, argv) {
  const result = spawnSync(program, argv, { cwd: ROOT, stdio: "inherit", shell: false });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
function insideSrc(name) {
  const abs = path.resolve(SRC, name);
  if (abs !== SRC && !abs.startsWith(SRC + path.sep)) throw new Error(`Not inside src: ${name}`);
  return abs;
}
(async () => {
  if (command === "extract") {
    const [script = "extract-public.cjs", ...opts] = args;
    if (!script.endsWith(".cjs") || !fs.existsSync(insideSrc(script))) {
      throw new Error("Specify an existing .cjs extraction script inside src/");
    }
    run(process.execPath, [insideSrc(script), ...opts]);
  } else if (command === "format") {
    const manifestPath = insideSrc("katcode-public.manifest.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    const entries = manifest.formatFiles || [];
    if (!entries.length) throw new Error("No formatFiles in extraction manifest");
    const prettier = path.join(ROOT, "node_modules/prettier/bin/prettier.cjs");
    if (!fs.existsSync(prettier)) throw new Error("Install project dependencies first: npm install");
    const files = [...new Set(entries)].map(insideSrc);
    for (const file of files) {
      if (!fs.existsSync(file)) throw new Error(`Missing file: ${file}`);
      const backup = file + ".before-format.bak";
      if (!fs.existsSync(backup)) fs.copyFileSync(file, backup);
    }
    run(process.execPath, [prettier, "--write", "--html-whitespace-sensitivity=strict", ...files]);
    console.log("Formatted files declared by extraction manifest. Backups were retained.");
  } else if (command === "build") {
    run("npm", ["run", "build:site"]);
  } else {
    console.log(`KATCODE runner (run in project root):
  node src/script-runner.cjs extract extract-public.cjs --source "/absolute/path/KATCODE.html"
  node src/script-runner.cjs format
  node src/script-runner.cjs build`);
  }
})().catch(error => { console.error(error.stack || String(error)); process.exitCode = 1; });
